import { getDb } from '@shinefold/db/client';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  contentDocuments,
  type TContentDocument,
} from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export async function createContentDocumentIfMissing(
  tenantId: string,
  document: TContentDocument,
): Promise<boolean> {
  const inserted = await getDb()
    .insert(contentDocuments)
    .values({ tenantId, ...publishedCopyColumns(document) })
    .onConflictDoNothing()
    .returning({ id: contentDocuments.id });

  return hasArrayGotItems(inserted);
}
