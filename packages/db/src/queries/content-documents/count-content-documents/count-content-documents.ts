import { getDb } from '@shinefold/db/client';
import type { TContentCopy } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { count } from 'drizzle-orm';

export async function countContentDocuments(
  tenantId: string,
  copy: TContentCopy,
): Promise<number> {
  const [row] = await getDb()
    .select({ total: count() })
    .from(contentDocuments)
    .where(liveDocumentsWithCopy(tenantId, copy));

  return row?.total ?? 0;
}
