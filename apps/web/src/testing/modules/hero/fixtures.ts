import type { ISanityImage } from '@shinefold/config';
import { MOCK_IMAGE_ASSET_UPDATED_AT } from '@shinefold/service/testing/shared/image';
import { STATIC_SANITY_IMAGE_BASE_URL } from '@web/testing/providers';

const MOCK_IMAGE_ASSET_ID =
  'image-6205dacc42424f7a83d8e20a7000d895f7cdc7dd-2400x1260-png';

export const mockSanityImage = ({
  assetId = MOCK_IMAGE_ASSET_ID,
  ...overrides
}: Partial<ISanityImage> = {}): ISanityImage => {
  return {
    assetId,
    assetUpdatedAt: MOCK_IMAGE_ASSET_UPDATED_AT,
    url: `${STATIC_SANITY_IMAGE_BASE_URL}${assetId}`,
    alt: 'A scenic mountain range',
    hotspot: { x: 0.5, y: 0.5, width: 1, height: 1 },
    crop: undefined,
    lqip: undefined,
    dimensions: { width: 1600, height: 1200, aspectRatio: 1600 / 1200 },
    ...overrides,
  };
};
