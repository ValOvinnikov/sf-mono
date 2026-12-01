import { getDb } from '@shinefold/db/client';
import { CONTENT_SOURCE, TENANT_STATUS } from '@shinefold/db/constants';
import { livePagesAndPosts } from '@shinefold/db/queries/content-documents/live-pages-and-posts';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { tenants } from '@shinefold/db/schema/tenants';
import { and, asc, count, eq, ne } from 'drizzle-orm';

export type TTenantPagesAndPostsCount = {
  tenantId: string;
  documentCount: number;
};

export async function countPagesAndPostsPerTenant(): Promise<
  TTenantPagesAndPostsCount[]
> {
  return getDb()
    .select({ tenantId: tenants.id, documentCount: count(contentDocuments.id) })
    .from(tenants)
    .leftJoin(
      contentDocuments,
      and(eq(contentDocuments.tenantId, tenants.id), livePagesAndPosts()),
    )
    .where(
      and(
        eq(tenants.contentSource, CONTENT_SOURCE.POSTGRES),
        ne(tenants.status, TENANT_STATUS.ARCHIVED),
      ),
    )
    .groupBy(tenants.id)
    .orderBy(asc(tenants.id));
}
