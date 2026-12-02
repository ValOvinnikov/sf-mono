import type { TContentDocument, TMaybeNull } from '@shinefold/config';
import type { TStoreAssetRow } from '@shinefold/service/store/context/context';
import { isNull } from '@shinefold/utils/primitives';

function toImageDimensions(
  width: TMaybeNull<number>,
  height: TMaybeNull<number>,
) {
  if (isNull(width) || isNull(height)) return undefined;
  return { width, height, aspectRatio: width / height };
}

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
  updatedAt,
}: TStoreAssetRow): TContentDocument {
  return {
    _id: id,
    _type: 'sanity.imageAsset',
    _createdAt: createdAt.toISOString(),
    _updatedAt: updatedAt.toISOString(),
    url,
    mimeType: mediaType,
    size: sizeBytes,
    originalFilename,
    metadata: {
      lqip: blurPlaceholder,
      dimensions: toImageDimensions(width, height),
      ...(focalPoint && { focalPoint }),
    },
  };
}
