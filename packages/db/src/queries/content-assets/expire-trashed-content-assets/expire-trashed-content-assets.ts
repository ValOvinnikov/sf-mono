import { getDb } from '@shinefold/db/client';
import {
  storedAssetFileUrl,
  storedFileUrls,
} from '@shinefold/db/queries/content-assets/stored-asset-file';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { lt } from 'drizzle-orm';

export async function expireTrashedContentAssets(
  cutoff: Date,
): Promise<string[]> {
  const expired = await getDb()
    .delete(contentAssets)
    .where(lt(contentAssets.deletedAt, cutoff))
    .returning({ fileUrl: storedAssetFileUrl });

  return storedFileUrls(expired);
}
