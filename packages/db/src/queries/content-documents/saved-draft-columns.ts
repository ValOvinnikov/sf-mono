import type { TContentDocument } from '@shinefold/config/types';
import { withStoredFields } from '@shinefold/db/queries/content-documents/kept-stored-fields';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { sql } from 'drizzle-orm';

export function draftDocumentColumns(
  document: TContentDocument,
  userId: string,
) {
  return {
    type: document._type,
    language: document.language ?? null,
    updatedBy: userId,
  };
}

export function savedDraftColumns(
  document: TContentDocument,
  userId: string,
  keptFields: readonly string[] = [],
) {
  return {
    ...draftDocumentColumns(document, userId),
    draft: withStoredFields(document, keptFields),
    revision: sql`${contentDocuments.revision} + 1`,
    updatedAt: new Date(),
  };
}
