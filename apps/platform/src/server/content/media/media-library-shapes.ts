import { MEDIA_TYPE } from '@shinefold/config/constants';
import type {
  TMaybeNull,
  TMaybeUndefined,
  TPartialByLocale,
} from '@shinefold/config/types';
import type { TContentAssetDetails } from '@shinefold/db/queries/content-assets/get-content-asset/get-content-asset';
import type {
  TMediaContentAsset,
  TMediaContentAssetWithUsage,
} from '@shinefold/db/queries/content-assets/list-content-assets-page/list-content-assets-page';
import { isNull } from '@shinefold/utils/primitives';
import { omit } from 'remeda';

type TMediaImageDimensions = {
  width: number;
  height: number;
};

export type TMediaTile = {
  id: string;
  url: string;
  filename: string;
  isSvg: boolean;
  blurPlaceholder: TMaybeNull<string>;
  focalX: TMaybeNull<number>;
  focalY: TMaybeNull<number>;
  dimensions: TMaybeUndefined<TMediaImageDimensions>;
  sizeBytes: number;
  altText: TPartialByLocale<string>;
};

export type TMediaGridTile = TMediaTile & {
  isUsed: boolean;
};

export type TMediaImageDetails = Omit<TMediaTile, 'blurPlaceholder'> & {
  createdAt: Date;
  createdByName: TMaybeUndefined<string>;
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
  width,
  height,
  sizeBytes,
  altText,
}: TMediaContentAsset): TMediaTile => ({
  id,
  url,
  filename: originalFilename,
  isSvg: mediaType === MEDIA_TYPE.SVG,
  blurPlaceholder,
  focalX,
  focalY,
  dimensions: isNull(width) || isNull(height) ? undefined : { width, height },
  sizeBytes,
  altText: altText ?? {},
});

export const toMediaGridTile = ({
  isUsed,
  ...asset
}: TMediaContentAssetWithUsage): TMediaGridTile => ({
  ...toMediaTile(asset),
  isUsed,
});

export const toMediaImageDetails = (
  asset: TContentAssetDetails,
): TMediaImageDetails => ({
  ...omit(toMediaTile(asset), ['blurPlaceholder']),
  createdAt: asset.createdAt,
  createdByName: asset.createdByName,
});
