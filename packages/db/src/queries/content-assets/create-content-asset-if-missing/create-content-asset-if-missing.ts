import { getDb } from '@shinefold/db/client';
import {
  contentAssets,
  type TNewContentAsset,
} from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export async function createContentAssetIfMissing(
  tenantId: string,
  asset: TNewContentAsset,
): Promise<boolean> {
  const created = await getDb()
    .insert(contentAssets)
    .values({ ...asset, tenantId })
    .onConflictDoNothing()
    .returning({ id: contentAssets.id });

  return hasArrayGotItems(created);
}
