import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  writeContentDocumentWithReferences,
  writtenDocumentColumns,
} from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';

export async function createContentDocumentIfMissing(
  tenantId: string,
  document: TContentDocument,
): Promise<boolean> {
  return writeContentDocumentWithReferences(
    getDb()
      .insert(contentDocuments)
      .values({ tenantId, ...publishedCopyColumns(document) })
      .onConflictDoNothing()
      .returning(writtenDocumentColumns),
    document,
    { isDraftCleared: false },
  );
}
