import { faker } from '@faker-js/faker';
import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import {
  IMAGE_CENTRE,
  SHARE_IMAGE_FOCAL_POINT_DECIMALS,
  SHARE_IMAGE_PATH,
  SHARE_IMAGE_SEARCH_PARAM,
  SHARE_IMAGE_SIZE,
} from '@web/constants/share-image';
import { mockSanityImage } from '@web/testing/modules/hero/fixtures';
import { SANITY_CDN_HOST } from '@web/testing/shared/sanity-image/constants';
import {
  MOCK_TENANT_BASE_URL,
  MOCK_TENANT_SANITY_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';

import { toSharingImage } from './to-sharing-image';

faker.seed(8364);

const MOCK_ASSET_ID = faker.string.uuid();
const MOCK_UPDATED_AT = faker.date.recent().toISOString();
const MOCK_LATER_UPDATED_AT = faker.date.soon().toISOString();
const mockCoordinate = (min: number, max: number) =>
  faker.number.float({
    min,
    max,
    fractionDigits: SHARE_IMAGE_FOCAL_POINT_DECIMALS,
  });
const MOCK_X = mockCoordinate(0, 0.4);
const MOCK_MOVED_X = mockCoordinate(0.6, 1);
const MOCK_Y = mockCoordinate(0, 1);
const MOCK_IMAGE = mockSanityImage({
  assetId: MOCK_ASSET_ID,
  assetUpdatedAt: MOCK_UPDATED_AT,
  hotspot: { x: MOCK_X, y: MOCK_Y, width: 1, height: 1 },
});
const storeShareImageUrl = (image = MOCK_IMAGE) =>
  new URL(toSharingImage(image, mockStoreTenant()).url, MOCK_TENANT_BASE_URL);

describe(toSharingImage, () => {
  it("leaves a Sanity tenant's image on the Sanity CDN, undeclared in size", () => {
    const image = toSharingImage(mockSanityImage(), MOCK_TENANT_SANITY_CONTEXT);

    expect(new URL(image.url).host).toBe(SANITY_CDN_HOST);
    expect(image.width).toBeUndefined();
  });

  describe('for a store tenant', () => {
    it('declares the share-image size', () => {
      const { width, height } = toSharingImage(MOCK_IMAGE, mockStoreTenant());

      expect({ width, height }).toEqual({
        width: SHARE_IMAGE_SIZE.WIDTH,
        height: SHARE_IMAGE_SIZE.HEIGHT,
      });
    });

    it("points at the asset's share image with its focal point and version", () => {
      const url = storeShareImageUrl();

      expect(url.pathname).toBe(`${SHARE_IMAGE_PATH}/${MOCK_ASSET_ID}`);
      expect(Object.fromEntries(url.searchParams)).toEqual({
        [SHARE_IMAGE_SEARCH_PARAM.X]: String(MOCK_X),
        [SHARE_IMAGE_SEARCH_PARAM.Y]: String(MOCK_Y),
        [SHARE_IMAGE_SEARCH_PARAM.VERSION]: MOCK_UPDATED_AT,
      });
    });

    it('rounds the focal point to the share-image precision', () => {
      const url = storeShareImageUrl({
        ...MOCK_IMAGE,
        hotspot: { x: 0.123456, y: 0.987654, width: 1, height: 1 },
      });

      expect(url.searchParams.get(SHARE_IMAGE_SEARCH_PARAM.X)).toBe('0.12');
      expect(url.searchParams.get(SHARE_IMAGE_SEARCH_PARAM.Y)).toBe('0.99');
    });

    it('centres an image with no focal point', () => {
      const url = storeShareImageUrl({ ...MOCK_IMAGE, hotspot: undefined });

      expect(url.searchParams.get(SHARE_IMAGE_SEARCH_PARAM.X)).toBe(
        String(IMAGE_CENTRE),
      );
      expect(url.searchParams.get(SHARE_IMAGE_SEARCH_PARAM.Y)).toBe(
        String(IMAGE_CENTRE),
      );
    });

    it.each([
      {
        change: 'the focal point moves',
        changed: {
          ...MOCK_IMAGE,
          hotspot: { x: MOCK_MOVED_X, y: MOCK_Y, width: 1, height: 1 },
        },
      },
      {
        change: 'the file is replaced',
        changed: { ...MOCK_IMAGE, assetUpdatedAt: MOCK_LATER_UPDATED_AT },
      },
    ])('gives a new URL when $change', ({ changed }) => {
      expect(storeShareImageUrl(changed).href).not.toBe(
        storeShareImageUrl().href,
      );
    });
  });
});
