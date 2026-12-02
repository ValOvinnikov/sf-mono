import 'server-only';

import {
  DETECTED_IMAGE_TYPE,
  IMAGE_CONTENT_TYPE,
  type TDetectedImageType,
  type TImageContentType,
} from '@platform/constants/upload';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TImageFormat = {
  contentType: TImageContentType;
  extension: TDetectedImageType;
};

const CONTENT_TYPE_BY_DETECTED_TYPE = {
  [DETECTED_IMAGE_TYPE.PNG]: IMAGE_CONTENT_TYPE.PNG,
  [DETECTED_IMAGE_TYPE.JPG]: IMAGE_CONTENT_TYPE.JPEG,
  [DETECTED_IMAGE_TYPE.WEBP]: IMAGE_CONTENT_TYPE.WEBP,
  [DETECTED_IMAGE_TYPE.AVIF]: IMAGE_CONTENT_TYPE.AVIF,
  [DETECTED_IMAGE_TYPE.GIF]: IMAGE_CONTENT_TYPE.GIF,
  [DETECTED_IMAGE_TYPE.SVG]: IMAGE_CONTENT_TYPE.SVG,
} as const satisfies Record<TDetectedImageType, TImageContentType>;

export const toAcceptedImageFormat = (
  detectedType: TMaybeUndefined<string>,
  acceptedTypes: readonly TDetectedImageType[],
): TMaybeUndefined<TImageFormat> => {
  const extension = acceptedTypes.find((type) => type === detectedType);
  return extension
    ? { contentType: CONTENT_TYPE_BY_DETECTED_TYPE[extension], extension }
    : undefined;
};
