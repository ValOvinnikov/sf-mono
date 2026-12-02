import { getDb } from '@shinefold/db/client';
import { KEPT_UPDATED_AT } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq } from 'drizzle-orm';

export async function restoreContentAsset(
  tenantId: string,
  id: string,
): Promise<boolean> {
  const restored = await getDb()
    .update(contentAssets)
    .set({ deletedAt: null, deletedBy: null, ...KEPT_UPDATED_AT })
    .where(and(trashedContentAssets(tenantId), eq(contentAssets.id, id)))
    .returning({ id: contentAssets.id });

  return hasArrayGotItems(restored);
}
