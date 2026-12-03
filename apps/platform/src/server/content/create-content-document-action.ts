'use server';

import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  buildNewDocument,
  findContentType,
  LANGUAGE_FIELD,
} from '@shinefold/config/content-model';

import {
  admitContentDocumentAction,
  isNewDocumentType,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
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
    buildDocument: async (id) => {
      const modelContext = await buildContentModelContext(context.tenant);
      const hasLanguage = type.fields.some(
        ({ name }) => name === LANGUAGE_FIELD,
      );

      return {
        ...buildNewDocument(type, modelContext, findContentType),
        ...(hasLanguage && { [LANGUAGE_FIELD]: modelContext.defaultLanguage }),
        _type: type.name,
        _id: id,
      };
    },
  });
};
