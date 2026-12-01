import { getDb } from '@shinefold/db/client';
import { trashedDocuments } from '@shinefold/db/queries/content-documents/content-document-trash';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq } from 'drizzle-orm';

export async function deleteContentDocumentForever(
  tenantId: string,
  id: string,
): Promise<boolean> {
  const deleted = await getDb()
    .delete(contentDocuments)
    .where(and(trashedDocuments(tenantId), eq(contentDocuments.id, id)))
    .returning({ id: contentDocuments.id });

  return hasArrayGotItems(deleted);
}
