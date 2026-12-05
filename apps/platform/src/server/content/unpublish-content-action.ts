'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { AUDIT_ACTION } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import type { TContentRevisionInput } from './admit-content-revision-action';
import { recordContentAuditEvent } from './record-content-audit-event';
import { revalidateContent } from './revalidate-content';
import type { TRevertContentResult } from './revert-content-result';
import { runContentRevert } from './run-content-revert';

export const unpublishContentAction = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
  input: TContentRevisionInput,
): Promise<TRevertContentResult> =>
  runContentRevert({
    tenantId,
    section,
    documentId,
    input,
    failureEvent: CONTENT_EDITOR_LOG.UNPUBLISH_FAILED,
    action: CONTENT_ACTION.UNPUBLISH,
    canRevert: (type) => !isPermanentContentType(type),
    inUseAction: DOCUMENT_IN_USE_ACTION.UNPUBLISH,
    revert: async (target) => {
      const unpublished =
        await queries.contentDocuments.unpublishContentDocument(
          target.tenantId,
          target.documentId,
          target.revision,
          target.userId,
        );
      if (unpublished.ok) {
        const { published } = unpublished.data;
        await revalidateContent({
          tenantId: target.tenantId,
          operation: SANITY_WEBHOOK_OPERATION.DELETE,
          before: published,
          after: null,
        });
        await recordContentAuditEvent(
          target.tenantId,
          AUDIT_ACTION.CONTENT_UNPUBLISHED,
          {
            documentId: target.documentId,
            documentType: published._type,
          },
        );
      }

      return unpublished;
    },
  });
