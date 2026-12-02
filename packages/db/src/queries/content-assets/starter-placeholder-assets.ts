import {
  MEDIA_TYPE,
  STARTER_PLACEHOLDER_IMAGE_FILES,
  type TStarterPlaceholderImageIds,
} from '@shinefold/config';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import { mapValues, values } from 'remeda';

const STARTER_IMAGES_PATH = '/starter-images/';
const PLACEHOLDER_ASSET_ID_PREFIX = 'image-starter-';
const SVG_SIZE = /width="(\d+)" height="(\d+)"/;

const PLACEHOLDER_ASSETS = mapValues(
  STARTER_PLACEHOLDER_IMAGE_FILES,
  ({ filename, svg }, image): TNewContentAsset => {
    const [, width, height] = SVG_SIZE.exec(svg) ?? [];

    return {
      id: `${PLACEHOLDER_ASSET_ID_PREFIX}${image.toLowerCase()}`,
      url: `${STARTER_IMAGES_PATH}${filename}`,
      mediaType: MEDIA_TYPE.SVG,
      sizeBytes: Buffer.byteLength(svg),
      width: Number(width),
      height: Number(height),
      originalFilename: filename,
    };
  },
);

export const PLACEHOLDER_ASSET_IDS: TStarterPlaceholderImageIds = mapValues(
  PLACEHOLDER_ASSETS,
  ({ id }) => id,
);

export function listPlaceholderAssets(): TNewContentAsset[] {
  return values(PLACEHOLDER_ASSETS);
}
