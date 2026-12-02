import { getDb } from '@shinefold/db/client';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { asc, desc } from 'drizzle-orm';

export async function listContentAssets(
  tenantId: string,
): Promise<TContentAssetRow[]> {
  return getDb()
    .select()
    .from(contentAssets)
    .where(liveContentAssets(tenantId))
    .orderBy(desc(contentAssets.createdAt), asc(contentAssets.id));
}
