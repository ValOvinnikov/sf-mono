import type {
  TStoreAssetRow,
  TStoreDocument,
} from '@shinefold/service/store/context/context';

export function toStoreImageAsset({
  id,
  url,
  mediaType,
  sizeBytes,
  originalFilename,
  blurPlaceholder,
  width,
  height,
  createdAt,
}: TStoreAssetRow): TStoreDocument {
  return {
    _id: id,
    _type: 'sanity.imageAsset',
    _createdAt: createdAt.toISOString(),
    url,
    mimeType: mediaType,
    size: sizeBytes,
    originalFilename,
    metadata: {
      lqip: blurPlaceholder,
      dimensions: { width, height, aspectRatio: width / height },
    },
  };
}
