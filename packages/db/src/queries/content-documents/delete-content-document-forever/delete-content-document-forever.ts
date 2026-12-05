import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedDocuments } from '@shinefold/db/queries/content-documents/content-document-trash';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq } from 'drizzle-orm';

export type TDeletedContentDocument = { type: string };

export async function deleteContentDocumentForever(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TDeletedContentDocument>> {
  const [deleted] = await getDb()
    .delete(contentDocuments)
    .where(and(trashedDocuments(tenantId), eq(contentDocuments.id, id)))
    .returning({ type: contentDocuments.type });

  return deleted;
}
