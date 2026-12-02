import 'server-only';

import {
  MEDIA_BLUR_PLACEHOLDER_PX,
  MEDIA_MAX_DIMENSION_PX,
} from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import sharp from 'sharp';

// Bounding the decoded pixels refuses a decompression bomb before it is decoded.
const MAX_INPUT_PIXELS = MEDIA_MAX_DIMENSION_PX * MEDIA_MAX_DIMENSION_PX;

export const buildMediaBlurPlaceholder = async (
  image: Buffer,
): Promise<string> => {
  const placeholder = await sharp(image, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize(MEDIA_BLUR_PLACEHOLDER_PX, MEDIA_BLUR_PLACEHOLDER_PX, {
      fit: 'inside',
    })
    .webp()
    .toBuffer();
  return `data:${IMAGE_CONTENT_TYPE.WEBP};base64,${placeholder.toString('base64')}`;
};
