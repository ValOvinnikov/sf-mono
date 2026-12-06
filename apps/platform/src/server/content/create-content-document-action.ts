'use server';

import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { contentLanguageFields } from '@platform/server/content/content-language-fields';
import { contentDocumentSchema } from '@platform/utils/content-document-schema/content-document-schema';
import { duplicateContentDocument } from '@platform/utils/duplicate-content-document/duplicate-content-document';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  LANGUAGE_FIELD,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

import { buildNewKindDocument } from './build-new-kind-document';
import {
  admitContentDocumentAction,
  documentTypeRefusal,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { isAtContentCeiling } from './is-at-content-ceiling';
import { memberAuthorFields } from './member-author-fields';
import { saveNewContentDocument } from './save-new-content-document';

export type TCreateContentDocument = (
  typeName: string,
  edits?: TContentDocument,
) => Promise<TNewContentDocumentResult>;

type TNewContentDocumentOptions = {
  edits?: TContentDocument;
  language?: string;
};

export const createContentDocumentAction = async (
  tenantId: string,
  section: string,
  typeName: string,
  { edits, language }: TNewContentDocumentOptions = {},
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(tenantId, section);
  if (!access.isAdmitted) return access.refusal;

  const { context, types } = access;
  const type = findContentType(typeName);
  const parsedEdits = edits && contentDocumentSchema.safeParse(edits);
  const typeRefusal = documentTypeRefusal(types, typeName, {
    viewer: context.viewer,
    action: CONTENT_ACTION.CREATE,
  });
  if (typeRefusal) return refusedNewDocument(typeRefusal);
  if (
    type?.kind !== CONTENT_TYPE_KIND.DOCUMENT ||
    (parsedEdits &&
      (!parsedEdits.success || parsedEdits.data._type !== typeName))
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }
  if (await isAtContentCeiling(context.tenant.id, typeName)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.AT_CEILING);
  }

  return saveNewContentDocument({
    tenantId: context.tenant.id,
    userId: context.membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: async (id, onPageTemplateCreated) => {
      if (parsedEdits?.success) {
        return duplicateContentDocument(parsedEdits.data, id);
      }

      const document = await buildNewKindDocument(
        {
          tenant: context.tenant,
          userId: context.membership.userId,
          onPageTemplateCreated,
        },
        type,
        id,
        await memberAuthorFields(context, type.name),
      );

      return LANGUAGE_FIELD in document
        ? { ...document, ...contentLanguageFields(context.tenant, language) }
        : document;
    },
  });
};
