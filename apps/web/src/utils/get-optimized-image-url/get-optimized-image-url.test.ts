import {
  MOCK_STARTER_ILLUSTRATION_PATH,
  mockStoreImageUrl,
} from '@web/testing/shared/store-image/fixtures';

import { getOptimizedImageUrl } from './get-optimized-image-url';

const MOCK_RASTER_URL = mockStoreImageUrl();
const MOCK_SIZE_PX = 64;

describe(getOptimizedImageUrl, () => {
  it('routes a raster image through the optimizer at the requested size', () => {
    const url = new URL(
      getOptimizedImageUrl({
        url: MOCK_RASTER_URL,
        width: MOCK_SIZE_PX,
        height: MOCK_SIZE_PX,
      }),
      MOCK_RASTER_URL,
    );

    expect(url.searchParams.get('url')).toBe(MOCK_RASTER_URL);
    expect(Number(url.searchParams.get('w'))).toBeGreaterThanOrEqual(
      MOCK_SIZE_PX,
    );
  });

  it('returns an SVG image unchanged', () => {
    expect(
      getOptimizedImageUrl({
        url: MOCK_STARTER_ILLUSTRATION_PATH,
        width: MOCK_SIZE_PX,
        height: MOCK_SIZE_PX,
      }),
    ).toBe(MOCK_STARTER_ILLUSTRATION_PATH);
  });
});
