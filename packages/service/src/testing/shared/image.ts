import type { ISanityImage } from '@shinefold/config';
import type { TRawSanityImage } from '@shinefold/service/shared/transformers/image/to-sanity-image';

export const MOCK_IMAGE_ALT = 'Alt text';
export const MOCK_IMAGE_ASSET_ID = 'image-abc123-800x600-jpg';
export const MOCK_IMAGE_URL =
  'https://cdn.sanity.io/images/test-project/test-dataset/abc123-800x600.jpg';
export const MOCK_IMAGE_ASSET_DOCUMENT_ID = 'image-1';
export const MOCK_IMAGE_ASSET_DOCUMENT = {
  _id: MOCK_IMAGE_ASSET_DOCUMENT_ID,
  _type: 'sanity.imageAsset',
  url: MOCK_IMAGE_URL,
};

export const MOCK_IMAGE_ASSET_UPDATED_AT = '2026-05-06T07:08:09.000Z';

export const MOCK_IMAGE_FOCAL_POINT = { x: 0.25, y: 0.75 };

const IMAGE_LQIP = 'data:image/png;base64,abc123';

function mockImageDimensions() {
  return { width: 800, height: 600, aspectRatio: 1.333 };
}

export function mockRawSanityImage(alt = MOCK_IMAGE_ALT): TRawSanityImage {
  return {
    alt,
    hotspot: null,
    crop: null,
    asset: {
      _id: MOCK_IMAGE_ASSET_ID,
      _updatedAt: MOCK_IMAGE_ASSET_UPDATED_AT,
      url: MOCK_IMAGE_URL,
      metadata: {
        lqip: IMAGE_LQIP,
        dimensions: mockImageDimensions(),
        focalPoint: null,
      },
    },
  };
}

export function mockSanityImageView(alt = MOCK_IMAGE_ALT): ISanityImage {
  return {
    assetId: MOCK_IMAGE_ASSET_ID,
    assetUpdatedAt: MOCK_IMAGE_ASSET_UPDATED_AT,
    url: MOCK_IMAGE_URL,
    alt,
    hotspot: undefined,
    crop: undefined,
    lqip: IMAGE_LQIP,
    dimensions: mockImageDimensions(),
  };
}
