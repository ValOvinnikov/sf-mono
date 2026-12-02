import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { storedAssetFileUrl } from '@shinefold/db/queries/content-assets/stored-asset-file';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq } from 'drizzle-orm';

export type TDeletedContentAsset = { fileUrl: TMaybeUndefined<string> };

export async function deleteContentAssetForever(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TDeletedContentAsset>> {
  const [deleted] = await getDb()
    .delete(contentAssets)
    .where(and(trashedContentAssets(tenantId), eq(contentAssets.id, id)))
    .returning({ fileUrl: storedAssetFileUrl });

  return deleted && { fileUrl: deleted.fileUrl ?? undefined };
}
