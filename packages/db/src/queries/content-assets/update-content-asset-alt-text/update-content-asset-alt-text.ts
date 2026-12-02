import type { TMaybeNull, TPartialByLocale } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { KEPT_UPDATED_AT } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq } from 'drizzle-orm';

export async function updateContentAssetAltText(
  tenantId: string,
  id: string,
  altText: TMaybeNull<TPartialByLocale<string>>,
): Promise<boolean> {
  const updated = await getDb()
    .update(contentAssets)
    .set({ altText, ...KEPT_UPDATED_AT })
    .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)))
    .returning({ id: contentAssets.id });

  return hasArrayGotItems(updated);
}
