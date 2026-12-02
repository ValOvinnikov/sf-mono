import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { ROW_LOCK } from '@shinefold/db/constants';
import { CHANGED_ASSET_CTE } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { and, eq, exists } from 'drizzle-orm';

export type TContentAssetFile = Omit<TContentAssetUpload, 'createdBy'>;

// The locked row is read inside the UPDATE so that two overlapping replaces each return the URL they overwrote, never the same one.
export async function replaceContentAssetFile(
  tenantId: string,
  id: string,
  file: TContentAssetFile,
): Promise<TMaybeUndefined<string>> {
  const db = getDb();
  const previous = db
    .select({
      tenantId: contentAssets.tenantId,
      id: contentAssets.id,
      url: contentAssets.url,
    })
    .from(contentAssets)
    .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)))
    .for(ROW_LOCK.UPDATE)
    .as('previous_asset');
  const changed = db.$with(CHANGED_ASSET_CTE).as(
    db
      .update(contentAssets)
      .set({ ...file, updatedAt: new Date() })
      .from(previous)
      .where(
        and(
          eq(contentAssets.tenantId, previous.tenantId),
          eq(contentAssets.id, previous.id),
        ),
      )
      .returning({ previousUrl: previous.url }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ previousUrl: changed.previousUrl }).from(changed)),
  );

  const [row] = await db
    .with(changed, raisedVersion)
    .select({ previousUrl: changed.previousUrl })
    .from(changed);

  return row?.previousUrl;
}
