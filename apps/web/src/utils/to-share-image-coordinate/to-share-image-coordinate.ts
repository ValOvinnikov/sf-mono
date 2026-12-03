import { SHARE_IMAGE_FOCAL_POINT_DECIMALS } from '@web/constants/share-image';

export const toShareImageCoordinate = (fraction: number): string =>
  String(Number(fraction.toFixed(SHARE_IMAGE_FOCAL_POINT_DECIMALS)));
