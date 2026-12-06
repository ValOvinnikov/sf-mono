import { contentAssets } from '@shinefold/db/schema/content-assets';

export const MEDIA_CONTENT_ASSET_COLUMNS = {
  id: contentAssets.id,
  url: contentAssets.url,
  mediaType: contentAssets.mediaType,
  sizeBytes: contentAssets.sizeBytes,
  width: contentAssets.width,
  height: contentAssets.height,
  blurPlaceholder: contentAssets.blurPlaceholder,
  originalFilename: contentAssets.originalFilename,
  focalX: contentAssets.focalX,
  focalY: contentAssets.focalY,
  altText: contentAssets.altText,
  altSuggestedLocales: contentAssets.altSuggestedLocales,
};
