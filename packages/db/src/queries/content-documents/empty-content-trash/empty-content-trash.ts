import { getDb } from '@shinefold/db/client';
import { trashedDocuments } from '@shinefold/db/queries/content-documents/content-document-trash';
import { contentDocuments } from '@shinefold/db/schema/content-documents';

export async function emptyContentTrash(tenantId: string): Promise<number> {
  const deleted = await getDb()
    .delete(contentDocuments)
    .where(trashedDocuments(tenantId))
    .returning({ id: contentDocuments.id });

  return deleted.length;
}
