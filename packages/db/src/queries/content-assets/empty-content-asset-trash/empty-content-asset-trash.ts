import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { contentAssets } from '@shinefold/db/schema/content-assets';

export async function emptyContentAssetTrash(
  tenantId: string,
): Promise<string[]> {
  const deleted = await getDb()
    .delete(contentAssets)
    .where(trashedContentAssets(tenantId))
    .returning({ url: contentAssets.url });

  return deleted.map(({ url }) => url);
}
