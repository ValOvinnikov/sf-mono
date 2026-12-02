import type { ISanityImage } from '@shinefold/config';
import {
  isTenantStoreContext,
  type TImageTransformOptions,
  type TTenantContentContext,
  urlForSanityImage,
} from '@shinefold/service';
import { getOptimizedImageUrl } from '@web/utils/get-optimized-image-url';

// Twice the 32px `SIZE.SM` avatar `PostMeta` renders, for 2x DPR displays.
const AUTHOR_AVATAR_SIZE_PX = 64;
const AUTHOR_AVATAR_TRANSFORM: TImageTransformOptions = {
  width: AUTHOR_AVATAR_SIZE_PX,
  height: AUTHOR_AVATAR_SIZE_PX,
  fit: 'crop',
  quality: 75,
};

export const toAuthorImageUrl = (
  image: ISanityImage,
  context: TTenantContentContext,
): string =>
  isTenantStoreContext(context)
    ? getOptimizedImageUrl({
        url: image.url,
        width: AUTHOR_AVATAR_SIZE_PX,
        height: AUTHOR_AVATAR_SIZE_PX,
      })
    : urlForSanityImage(image, context, AUTHOR_AVATAR_TRANSFORM);
