import {
  uploadStarterPlaceholderImages,
  type TStarterPlaceholderImageIds,
} from '@shinefold/config';
import { MEDIA_TYPE } from '@shinefold/config/constants';
import type { TTenantSanityClient } from '@worker/utils/tenant-sanity-client/tenant-sanity-client';

export function uploadPlaceholderImages(
  client: TTenantSanityClient,
): Promise<TStarterPlaceholderImageIds> {
  return uploadStarterPlaceholderImages(async ({ filename, svg }) => {
    const asset = await client.assets.upload('image', Buffer.from(svg), {
      filename,
      contentType: MEDIA_TYPE.SVG,
    });
    return asset._id;
  });
}
