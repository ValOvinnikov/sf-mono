import { getDb } from '@shinefold/db/client';
import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import {
  contentAssets,
  type TContentAssetRow,
  type TNewContentAsset,
} from '@shinefold/db/schema/content-assets';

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

export async function recordContentAsset(
  tenantId: string,
  upload: TContentAssetUpload,
): Promise<TContentAssetRow> {
  const [asset] = await getDb()
    .insert(contentAssets)
    .values({
      ...upload,
      tenantId,
      id: `${CONTENT_ASSET_ID_PREFIX}${crypto.randomUUID()}`,
    })
    .returning();
  if (!asset) throw new Error('recordContentAsset: insert returned no row.');

  return asset;
}
