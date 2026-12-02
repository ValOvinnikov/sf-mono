import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { users } from '@shinefold/db/schema/auth';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { decryptOptionalPersonalValue } from '@shinefold/db/utils/personal-data/personal-data';
import { and, eq } from 'drizzle-orm';

export type TContentAssetDetails = TContentAssetRow & {
  createdByName: TMaybeUndefined<string>;
};

export async function getContentAsset(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentAssetDetails>> {
  const [row] = await getDb()
    .select({
      asset: contentAssets,
      createdByNameEncrypted: users.nameEncrypted,
    })
    .from(contentAssets)
    .leftJoin(users, eq(contentAssets.createdBy, users.id))
    .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)));
  if (!row) return undefined;

  const { asset, createdByNameEncrypted } = row;

  return {
    ...asset,
    createdByName:
      decryptOptionalPersonalValue(createdByNameEncrypted) ?? undefined,
  };
}
