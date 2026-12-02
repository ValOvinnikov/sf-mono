import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  CHANGED_ASSET_CTE,
  KEPT_UPDATED_AT,
} from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, exists } from 'drizzle-orm';

export type TFocalPoint = { x: number; y: number };

export async function updateContentAssetFocalPoint(
  tenantId: string,
  id: string,
  focalPoint: TMaybeUndefined<TFocalPoint>,
): Promise<boolean> {
  const db = getDb();
  const changed = db.$with(CHANGED_ASSET_CTE).as(
    db
      .update(contentAssets)
      .set({
        focalX: focalPoint?.x ?? null,
        focalY: focalPoint?.y ?? null,
        ...KEPT_UPDATED_AT,
      })
      .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)))
      .returning({ id: contentAssets.id }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ id: changed.id }).from(changed)),
  );

  const rows = await db
    .with(changed, raisedVersion)
    .select({ id: changed.id })
    .from(changed);

  return hasArrayGotItems(rows);
}
