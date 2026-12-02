import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq } from 'drizzle-orm';

export async function deleteContentAssetForever(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<string>> {
  const [deleted] = await getDb()
    .delete(contentAssets)
    .where(and(trashedContentAssets(tenantId), eq(contentAssets.id, id)))
    .returning({ url: contentAssets.url });

  return deleted?.url;
}
