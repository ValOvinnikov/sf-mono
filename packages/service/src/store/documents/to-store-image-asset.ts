import type { TContentDocument } from '@shinefold/config';
import type { TStoreAssetRow } from '@shinefold/service/store/context/context';

export function toStoreImageAsset({
  id,
  url,
  mediaType,
  sizeBytes,
  originalFilename,
  blurPlaceholder,
  width,
  height,
  focalPoint,
  createdAt,
}: TStoreAssetRow): TContentDocument {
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
      ...(focalPoint && { focalPoint }),
    },
  };
}
