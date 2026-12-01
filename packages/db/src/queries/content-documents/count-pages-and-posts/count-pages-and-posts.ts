import { getDb } from '@shinefold/db/client';
import { livePagesAndPosts } from '@shinefold/db/queries/content-documents/live-pages-and-posts';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, count, eq } from 'drizzle-orm';

export async function countPagesAndPosts(tenantId: string): Promise<number> {
  const [row] = await getDb()
    .select({ total: count() })
    .from(contentDocuments)
    .where(and(eq(contentDocuments.tenantId, tenantId), livePagesAndPosts()));

  return row?.total ?? 0;
}
