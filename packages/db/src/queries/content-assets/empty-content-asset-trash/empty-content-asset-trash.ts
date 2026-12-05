import { getDb } from '@shinefold/db/client';
import { trashedContentAssets } from '@shinefold/db/queries/content-assets/content-asset-trash';
import {
  storedAssetFileUrl,
  storedFileUrls,
} from '@shinefold/db/queries/content-assets/stored-asset-file';
import { contentAssets } from '@shinefold/db/schema/content-assets';

export async function emptyContentAssetTrash(
  tenantId: string,
): Promise<{ count: number; fileUrls: string[] }> {
  const deleted = await getDb()
    .delete(contentAssets)
    .where(trashedContentAssets(tenantId))
    .returning({ fileUrl: storedAssetFileUrl });

  return { count: deleted.length, fileUrls: storedFileUrls(deleted) };
}
