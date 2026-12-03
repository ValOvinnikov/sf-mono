'use server';

import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';

import { buildNewKindDocument } from './build-new-kind-document';
import {
  admitContentDocumentAction,
  isNewDocumentType,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { memberAuthorFields } from './member-author-fields';
import { saveNewContentDocument } from './save-new-content-document';

export const createContentDocumentAction = async (
  tenantId: string,
  section: string,
  typeName: string,
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(tenantId, section);
  if (!access.isAdmitted) return access.refusal;

  const { context, types } = access;
  const type = findContentType(typeName);
  if (
    !isNewDocumentType(types, typeName) ||
    type?.kind !== CONTENT_TYPE_KIND.DOCUMENT
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  return saveNewContentDocument({
    tenantId: context.tenant.id,
    userId: context.membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: async (id) =>
      buildNewKindDocument(
        context.tenant,
        type,
        id,
        await memberAuthorFields(context, type.name),
      ),
  });
};
