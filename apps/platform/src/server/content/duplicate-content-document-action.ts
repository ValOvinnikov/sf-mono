'use server';

import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { duplicateContentDocument } from '@platform/utils/duplicate-content-document/duplicate-content-document';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

import {
  admitContentDocumentAction,
  documentTypeRefusal,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { isAtContentCeiling } from './is-at-content-ceiling';
import { saveNewContentDocument } from './save-new-content-document';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

export const duplicateContentDocumentAction = async (
  tenantId: string,
  section: string,
  documentId: string,
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(tenantId, section);
  if (!access.isAdmitted) return access.refusal;

  const { context, types } = access;
  const entry = await queries.contentDocuments.getContentDocument(
    context.tenant.id,
    documentId,
    CONTENT_COPY.DRAFT,
  );
  const refusal = documentTypeRefusal(types, entry?.document._type, {
    viewer: context.viewer,
    action: CONTENT_ACTION.DUPLICATE,
  });
  if (refusal) return refusedNewDocument(refusal);
  if (
    !entry ||
    (await isStoredAutomaticRedirect(context.tenant.id, section, documentId))
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }
  if (await isAtContentCeiling(context.tenant.id, entry.document._type)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.AT_CEILING);
  }

  return saveNewContentDocument({
    tenantId: context.tenant.id,
    userId: context.membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.DUPLICATE_FAILED,
    buildDocument: async (id) => duplicateContentDocument(entry.document, id),
  });
};
