import {
  MOCK_STARTER_ILLUSTRATION_PATH,
  mockStoreImageUrl,
} from '@web/testing/shared/store-image/fixtures';

import { isSvgUrl } from './is-svg-url';

describe(isSvgUrl, () => {
  it.each([
    mockStoreImageUrl('logo.svg'),
    mockStoreImageUrl('LOGO.SVG'),
    mockStoreImageUrl('logo.svg?v=2'),
    MOCK_STARTER_ILLUSTRATION_PATH,
  ])('recognises %s as an SVG', (url) => {
    expect(isSvgUrl(url)).toBe(true);
  });

  it.each([mockStoreImageUrl(), mockStoreImageUrl('svg/photo.png')])(
    'treats %s as a raster image',
    (url) => {
      expect(isSvgUrl(url)).toBe(false);
    },
  );
});
