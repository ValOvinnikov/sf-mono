'use server';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { CONTENT_ACTION } from '@platform/constants/content-permissions';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { contentTitleSchema } from '@platform/utils/content-title-schema/content-title-schema';
import { duplicateContentDocument } from '@platform/utils/duplicate-content-document/duplicate-content-document';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import { findContentType, TITLE_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { z } from 'zod';

import { buildNewKindDocument } from './build-new-kind-document';
import {
  admitContentDocumentAction,
  documentTypeRefusal,
  refusedNewDocument,
  type TNewContentDocumentResult,
} from './content-document-action-input';
import { isAtContentCeiling } from './is-at-content-ceiling';
import { saveNewContentDocument } from './save-new-content-document';

const createTemplateInputSchema = z.object({
  title: contentTitleSchema,
  type: z.enum(TEMPLATE_KIND_TYPES),
  copyOfId: z.string().min(1).optional(),
});

export type TCreateTemplateInput = z.input<typeof createTemplateInputSchema>;

export const createTemplateAction = async (
  tenantId: string,
  input: TCreateTemplateInput,
): Promise<TNewContentDocumentResult> => {
  const access = await admitContentDocumentAction(
    tenantId,
    CONTENT_SECTION.TEMPLATES,
  );
  if (!access.isAdmitted) return access.refusal;

  const parsed = createTemplateInputSchema.safeParse(input);
  if (!parsed.success) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const { context, types } = access;
  const { tenant, membership, viewer } = context;
  const { title, type: typeName, copyOfId } = parsed.data;
  const typeRefusal = documentTypeRefusal(types, typeName, {
    viewer,
    action: CONTENT_ACTION.CREATE,
  });
  if (typeRefusal) return refusedNewDocument(typeRefusal);

  const type = findContentType(typeName);
  const source = copyOfId
    ? await queries.contentDocuments.getContentDocument(
        tenant.id,
        copyOfId,
        CONTENT_COPY.DRAFT,
      )
    : undefined;
  if (
    type?.kind !== CONTENT_TYPE_KIND.DOCUMENT ||
    (copyOfId && source?.document._type !== typeName)
  ) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }
  if (await isAtContentCeiling(tenant.id, typeName)) {
    return refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.AT_CEILING);
  }

  return saveNewContentDocument({
    tenantId: tenant.id,
    userId: membership.userId,
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
    buildDocument: async (id) =>
      source
        ? {
            ...duplicateContentDocument(source.document, id),
            [TITLE_FIELD]: title,
          }
        : buildNewKindDocument(
            { tenant, userId: membership.userId },
            type,
            id,
            { [TITLE_FIELD]: title },
          ),
  });
};
