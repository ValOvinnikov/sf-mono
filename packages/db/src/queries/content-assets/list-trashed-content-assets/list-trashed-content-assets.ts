import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { users } from '@shinefold/db/schema/auth';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { decryptOptionalPersonalValue } from '@shinefold/db/utils/personal-data/personal-data';
import { desc, eq, sql } from 'drizzle-orm';

export type TTrashedContentAsset = {
  id: string;
  filename: string;
  deletedAt: Date;
  deletedByName: TMaybeUndefined<string>;
};

export async function listTrashedContentAssets(
  tenantId: string,
): Promise<TTrashedContentAsset[]> {
  const rows = await getDb()
    .select({
      id: contentAssets.id,
      filename: contentAssets.originalFilename,
      deletedAt: sql<Date>`${contentAssets.deletedAt}`.mapWith(
        contentAssets.deletedAt,
      ),
      deletedByNameEncrypted: users.nameEncrypted,
    })
    .from(contentAssets)
    .leftJoin(users, eq(contentAssets.deletedBy, users.id))
    .where(trashedContentAssets(tenantId))
    .orderBy(desc(contentAssets.deletedAt), contentAssets.id);

  return rows.map(({ deletedByNameEncrypted, ...asset }) => ({
    ...asset,
    deletedByName:
      decryptOptionalPersonalValue(deletedByNameEncrypted) ?? undefined,
  }));
}
