import { getDb } from '@shinefold/db/client';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, inArray } from 'drizzle-orm';

export async function listContentAssetsByIds(
  tenantId: string,
  ids: readonly string[],
): Promise<TContentAssetRow[]> {
  if (!hasArrayGotItems(ids)) {
    return [];
  }

  return getDb()
    .select()
    .from(contentAssets)
    .where(and(liveContentAssets(tenantId), inArray(contentAssets.id, ids)));
}
