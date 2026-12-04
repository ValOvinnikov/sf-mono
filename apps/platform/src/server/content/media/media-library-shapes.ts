import { MEDIA_TYPE } from '@shinefold/config/constants';
import type {
  TMaybeNull,
  TMaybeUndefined,
  TPartialByLocale,
} from '@shinefold/config/types';
import type { TContentAssetDetails } from '@shinefold/db/queries/content-assets/get-content-asset/get-content-asset';
import type { TMediaContentAsset } from '@shinefold/db/queries/content-assets/list-content-assets-page/list-content-assets-page';
import { isNull } from '@shinefold/utils/primitives';

export type TMediaTile = {
  id: string;
  url: string;
  filename: string;
  isSvg: boolean;
  blurPlaceholder: TMaybeNull<string>;
  focalX: TMaybeNull<number>;
  focalY: TMaybeNull<number>;
};

type TMediaImageDimensions = {
  width: number;
  height: number;
};

export type TMediaImageDetails = Omit<TMediaTile, 'blurPlaceholder'> & {
  dimensions: TMaybeUndefined<TMediaImageDimensions>;
  sizeBytes: number;
  createdAt: Date;
  createdByName: TMaybeUndefined<string>;
  altText: TPartialByLocale<string>;
};

export type TMediaImageUse = {
  id: string;
  title: string;
  href: TMaybeUndefined<string>;
};

export type TMediaUploadLimits = {
  tenantId: string;
  uploadLimitBytes: number;
  remainingBytes: number;
};

export type TMediaStorage = {
  usedBytes: number;
  allowanceBytes: number;
};

export const toMediaTile = ({
  id,
  url,
  mediaType,
  originalFilename,
  blurPlaceholder,
  focalX,
  focalY,
}: TMediaContentAsset): TMediaTile => ({
  id,
  url,
  filename: originalFilename,
  isSvg: mediaType === MEDIA_TYPE.SVG,
  blurPlaceholder,
  focalX,
  focalY,
});

export const toMediaImageDetails = ({
  id,
  url,
  mediaType,
  originalFilename,
  focalX,
  focalY,
  width,
  height,
  sizeBytes,
  createdAt,
  createdByName,
  altText,
}: TContentAssetDetails): TMediaImageDetails => ({
  id,
  url,
  filename: originalFilename,
  isSvg: mediaType === MEDIA_TYPE.SVG,
  focalX,
  focalY,
  dimensions: isNull(width) || isNull(height) ? undefined : { width, height },
  sizeBytes,
  createdAt,
  createdByName,
  altText: altText ?? {},
});
