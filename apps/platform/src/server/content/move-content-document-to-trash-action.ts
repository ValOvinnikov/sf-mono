'use server';

import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import {
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { AUDIT_ACTION } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems, isUndefined } from '@shinefold/utils/primitives';

import { documentTypeRefusal } from './content-document-action-input';
import {
  admitContentTrashAction,
  contentTrashRefusal,
  contentTrashSuccess,
  documentInUseRefusal,
  runContentTrashWrite,
  type TContentTrashResult,
} from './content-trash-access';
import { findDocumentInUse } from './document-in-use/find-document-in-use';
import { isLastTemplateOfKind } from './is-last-template-of-kind';
import { recordContentAuditEvent } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';

export const moveContentDocumentToTrashAction = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<TContentTrashResult> => {
  if (!isContentDocumentSection(section)) {
    return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);
  }

  const access = await admitContentTrashAction(tenantId, {
    isManagerOnly: false,
  });
  if (!access.isAdmitted) return access.refusal;

  const { tenant, membership, viewer } = access.context;

  return runContentTrashWrite({
    failureEvent: CONTENT_TRASH_LOG.MOVE_FAILED,
    logContext: { tenantId: tenant.id, documentId },
    write: async () => {
      const entry = await queries.contentDocuments.getContentDocument(
        tenant.id,
        documentId,
        CONTENT_COPY.DRAFT,
      );
      const typeRefusal = documentTypeRefusal(
        CONTENT_SECTION_EDITORS[section].types,
        entry?.document._type,
        { viewer, action: CONTENT_ACTION.MOVE_TO_TRASH },
      );
      if (typeRefusal) return contentTrashRefusal(typeRefusal);
      if (await isLastTemplateOfKind(tenant.id, entry?.document._type)) {
        return contentTrashRefusal(CONTENT_TRASH_REFUSAL.LAST_TEMPLATE);
      }

      const places = await findDocumentInUse({
        tenantId: tenant.id,
        defaultLanguage: tenant.locale,
        documentId,
        action: DOCUMENT_IN_USE_ACTION.DELETE,
      });
      if (hasArrayGotItems(places)) return documentInUseRefusal(places);

      const moved = await queries.contentDocuments.moveContentDocumentToTrash(
        tenant.id,
        documentId,
        membership.userId,
      );
      if (!moved.ok)
        return contentTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND);

      const { type, published } = moved.data;
      if (published) {
        await revalidateContent({
          tenantId: tenant.id,
          operation: SANITY_WEBHOOK_OPERATION.DELETE,
          before: published,
          after: null,
        });
      }
      await recordContentAuditEvent(tenant.id, AUDIT_ACTION.CONTENT_TRASHED, {
        documentId,
        documentType: type,
        wasPublished: !isUndefined(published),
      });

      return contentTrashSuccess();
    },
  });
};
