import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { and, eq } from 'drizzle-orm';

export async function getContentAsset(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentAssetRow>> {
  const [asset] = await getDb()
    .select()
    .from(contentAssets)
    .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)));

  return asset;
}
