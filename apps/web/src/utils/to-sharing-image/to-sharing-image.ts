import type { ISanityImage } from '@shinefold/config';
import {
  isTenantStoreContext,
  type TTenantContentContext,
  urlForSanityImage,
} from '@shinefold/service';
import {
  IMAGE_CENTRE,
  SHARE_IMAGE_PATH,
  SHARE_IMAGE_SEARCH_PARAM,
  SHARE_IMAGE_SIZE,
} from '@web/constants/share-image';
import { toShareImageCoordinate } from '@web/utils/to-share-image-coordinate';

type TSharingImage = { url: string; width?: number; height?: number };

const toShareImagePath = ({
  assetId,
  assetUpdatedAt,
  hotspot,
}: ISanityImage): string => {
  const search = new URLSearchParams({
    [SHARE_IMAGE_SEARCH_PARAM.X]: toShareImageCoordinate(
      hotspot?.x ?? IMAGE_CENTRE,
    ),
    [SHARE_IMAGE_SEARCH_PARAM.Y]: toShareImageCoordinate(
      hotspot?.y ?? IMAGE_CENTRE,
    ),
    [SHARE_IMAGE_SEARCH_PARAM.VERSION]: assetUpdatedAt,
  });
  return `${SHARE_IMAGE_PATH}/${encodeURIComponent(assetId)}?${search}`;
};

export const toSharingImage = (
  image: ISanityImage,
  context: TTenantContentContext,
): TSharingImage =>
  isTenantStoreContext(context)
    ? {
        url: toShareImagePath(image),
        width: SHARE_IMAGE_SIZE.WIDTH,
        height: SHARE_IMAGE_SIZE.HEIGHT,
      }
    : { url: urlForSanityImage(image, context) };
