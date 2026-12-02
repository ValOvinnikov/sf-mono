import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { raiseContentVersionAfter } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq, exists } from 'drizzle-orm';

export type TContentAssetFile = Omit<TContentAssetUpload, 'createdBy'>;

export async function replaceContentAssetFile(
  tenantId: string,
  id: string,
  file: TContentAssetFile,
): Promise<TMaybeUndefined<string>> {
  const db = getDb();
  const isThisAsset = and(
    liveContentAssets(tenantId),
    eq(contentAssets.id, id),
  );
  const previous = db
    .$with('previous_asset')
    .as(
      db
        .select({ url: contentAssets.url })
        .from(contentAssets)
        .where(isThisAsset),
    );
  const changed = db.$with('changed_asset').as(
    db
      .update(contentAssets)
      .set({ ...file, updatedAt: new Date() })
      .where(isThisAsset)
      .returning({ id: contentAssets.id }),
  );
  const raisedVersion = raiseContentVersionAfter(tenantId, changed);

  const [row] = await db
    .with(previous, changed, raisedVersion)
    .select({ previousUrl: previous.url })
    .from(previous)
    .where(exists(db.select({ id: changed.id }).from(changed)));

  return row?.previousUrl;
}
