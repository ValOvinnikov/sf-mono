import { getDb } from '@shinefold/db/client';
import { isStoredAssetFile } from '@shinefold/db/queries/content-assets/stored-asset-file';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq, ne, sql } from 'drizzle-orm';

export function storedContentAssetBytes(
  tenantId: string,
  exceptAssetId?: string,
) {
  return getDb()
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
        isStoredAssetFile,
        exceptAssetId ? ne(contentAssets.id, exceptAssetId) : undefined,
      ),
    );
}

export async function sumContentAssetStorageBytes(
  tenantId: string,
): Promise<number> {
  const [row] = await storedContentAssetBytes(tenantId);

  return row?.usedBytes ?? 0;
}
