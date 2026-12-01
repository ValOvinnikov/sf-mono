import { getDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { lt } from 'drizzle-orm';

export async function expireTrashedContentDocuments(
  cutoff: Date,
): Promise<number> {
  const deleted = await getDb()
    .delete(contentDocuments)
    .where(lt(contentDocuments.deletedAt, cutoff))
    .returning({ id: contentDocuments.id });

  return deleted.length;
}
