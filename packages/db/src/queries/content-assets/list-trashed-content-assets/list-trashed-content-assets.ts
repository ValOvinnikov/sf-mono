import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import {
  readUserNameOrEmail,
  userLabelColumns,
} from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import { users } from '@shinefold/db/schema/auth';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { desc, eq, sql } from 'drizzle-orm';

export type TTrashedContentAsset = {
  id: string;
  filename: string;
  sizeBytes: number;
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
      sizeBytes: contentAssets.sizeBytes,
      deletedAt: sql<Date>`${contentAssets.deletedAt}`.mapWith(
        contentAssets.deletedAt,
      ),
      deletedBy: userLabelColumns,
    })
    .from(contentAssets)
    .leftJoin(users, eq(contentAssets.deletedBy, users.id))
    .where(trashedContentAssets(tenantId))
    .orderBy(desc(contentAssets.deletedAt), contentAssets.id);

  return rows.map(({ deletedBy, ...asset }) => ({
    ...asset,
    deletedByName: readUserNameOrEmail(deletedBy) ?? undefined,
  }));
}
