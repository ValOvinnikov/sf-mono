import { ERROR_CODE, type TErrorCode } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import { storedContentAssetBytes } from '@shinefold/db/queries/content-assets/sum-content-asset-storage-bytes';
import {
  contentAssets,
  type TContentAssetRow,
  type TNewContentAsset,
} from '@shinefold/db/schema/content-assets';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, gt } from 'drizzle-orm';

export type TContentAssetUpload = Pick<
  TNewContentAsset,
  | 'url'
  | 'mediaType'
  | 'sizeBytes'
  | 'width'
  | 'height'
  | 'blurPlaceholder'
  | 'originalFilename'
  | 'createdBy'
>;

// `neon-http` has no transactions, so the row is taken back when a fresh total, which counts every racing upload, exceeds the limit: two uploads racing for the last space may both be refused, never both kept.
export async function recordContentAsset(
  tenantId: string,
  upload: TContentAssetUpload,
  storageLimitBytes: number,
): Promise<TResult<TContentAssetRow, TErrorCode>> {
  const db = getDb();
  const [asset] = await db
    .insert(contentAssets)
    .values({
      ...upload,
      tenantId,
      id: `${CONTENT_ASSET_ID_PREFIX}${crypto.randomUUID()}`,
    })
    .onConflictDoNothing({
      target: [contentAssets.tenantId, contentAssets.url],
    })
    .returning();
  if (!asset) return errorResult(ERROR_CODE.DB_URL_ALREADY_RECORDED);

  const [overLimit] = await db
    .delete(contentAssets)
    .where(
      and(
        eq(contentAssets.tenantId, tenantId),
        eq(contentAssets.id, asset.id),
        gt(storedContentAssetBytes(tenantId), storageLimitBytes),
      ),
    )
    .returning({ id: contentAssets.id });

  return overLimit
    ? errorResult(ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED)
    : okResult(asset);
}
