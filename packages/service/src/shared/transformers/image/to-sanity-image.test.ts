import { TYPESCRIPT_TYPE } from '@shinefold/config/constants';
import {
  MOCK_IMAGE_FOCAL_POINT,
  mockRawSanityImage,
  mockSanityImageView,
} from '@shinefold/service/testing/shared/image';

import { toSanityImage } from './to-sanity-image';

const MOCK_HOTSPOT = { x: 0.5, y: 0.4, height: 0.8, width: 0.7 };
const MOCK_FIELD_HOTSPOT = {
  _type: 'sanity.imageHotspot' as const,
  ...MOCK_HOTSPOT,
};
const MOCK_CROP = { top: 0.1, bottom: 0.2, left: 0.3, right: 0.05 };

describe(toSanityImage, () => {
  it('maps all fields from raw input', () => {
    const result = toSanityImage(mockRawSanityImage());

    expect(result).toEqual(mockSanityImageView());
  });

  it('maps hotspot and crop when present', () => {
    const result = toSanityImage({
      ...mockRawSanityImage(),
      hotspot: MOCK_FIELD_HOTSPOT,
      crop: { _type: 'sanity.imageCrop', ...MOCK_CROP },
    });

    expect(result).toEqual({
      ...mockSanityImageView(),
      hotspot: MOCK_HOTSPOT,
      crop: MOCK_CROP,
    });
  });

  describe('with a focal point on its asset', () => {
    const image = mockRawSanityImage();
    const withAssetFocalPoint = {
      ...image,
      asset: {
        ...image.asset,
        metadata: {
          lqip: null,
          dimensions: null,
          focalPoint: MOCK_IMAGE_FOCAL_POINT,
        },
      },
    };

    it("uses the asset's focal point when the field sets no hotspot", () => {
      const result = toSanityImage(withAssetFocalPoint);

      expect(result?.hotspot).toEqual({
        ...MOCK_IMAGE_FOCAL_POINT,
        width: 1,
        height: 1,
      });
    });

    it("keeps the field's own hotspot", () => {
      const result = toSanityImage({
        ...withAssetFocalPoint,
        hotspot: MOCK_FIELD_HOTSPOT,
      });

      expect(result?.hotspot).toEqual(MOCK_HOTSPOT);
    });
  });

  it('maps a missing alt text to an empty string', () => {
    const result = toSanityImage({ ...mockRawSanityImage(), alt: null });

    expect(result).toEqual(mockSanityImageView(''));
  });

  it('returns undefined lqip and dimensions when metadata is absent', () => {
    const image = mockRawSanityImage();

    const result = toSanityImage({
      ...image,
      asset: { ...image.asset, metadata: null },
    });

    expect(result).toEqual({
      ...mockSanityImageView(),
      lqip: undefined,
      dimensions: undefined,
    });
  });

  it.each([
    { input: TYPESCRIPT_TYPE.NULL, raw: null },
    { input: 'undefined', raw: undefined },
    {
      input: 'an image with no asset',
      raw: { ...mockRawSanityImage(), asset: null },
    },
  ])('returns undefined for $input', ({ raw }) => {
    const result = toSanityImage(raw);

    expect(result).toBeUndefined();
  });
});
