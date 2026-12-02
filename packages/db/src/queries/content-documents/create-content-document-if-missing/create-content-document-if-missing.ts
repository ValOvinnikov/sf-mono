import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { writeContentDocumentWithReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';

export async function createContentDocumentIfMissing(
  tenantId: string,
  document: TContentDocument,
): Promise<boolean> {
  const written = await writeContentDocumentWithReferences(
    getDb()
      .insert(contentDocuments)
      .values({ tenantId, ...publishedCopyColumns(document) })
      .onConflictDoNothing()
      .returning(writtenDocumentColumns),
    document,
    { copy: CONTENT_COPY.PUBLISHED, isDraftCleared: false },
  );

  return !isUndefined(written);
}
