import { getDb } from '@shinefold/db/client';
import {
  CHANGED_ASSET_CTE,
  KEPT_UPDATED_AT,
} from '@shinefold/db/queries/content-assets/content-asset-changes';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, exists } from 'drizzle-orm';

export async function restoreContentAsset(
  tenantId: string,
  id: string,
): Promise<boolean> {
  const db = getDb();
  const restored = db.$with(CHANGED_ASSET_CTE).as(
    db
      .update(contentAssets)
      .set({ deletedAt: null, deletedBy: null, ...KEPT_UPDATED_AT })
      .where(and(trashedContentAssets(tenantId), eq(contentAssets.id, id)))
      .returning({ id: contentAssets.id }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ id: restored.id }).from(restored)),
  );

  const rows = await db
    .with(restored, raisedVersion)
    .select({ id: restored.id })
    .from(restored);

  return hasArrayGotItems(rows);
}
