import { getDb } from '@shinefold/db/client';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq, sql } from 'drizzle-orm';

// Our Blob store's files have absolute URLs; the starter placeholders are served from the site's own paths and cost no storage.
const STORED_FILE_URL_PATTERN = '^https?://';

export async function sumContentAssetStorageBytes(
  tenantId: string,
): Promise<number> {
  const [row] = await getDb()
    .select({
      usedBytes:
        sql<number>`coalesce(sum(${contentAssets.sizeBytes}), 0)`.mapWith(
          Number,
        ),
    })
    .from(contentAssets)
    .where(
      and(
        eq(contentAssets.tenantId, tenantId),
        sql`${contentAssets.url} ~* ${STORED_FILE_URL_PATTERN}`,
      ),
    );

  return row?.usedBytes ?? 0;
}
