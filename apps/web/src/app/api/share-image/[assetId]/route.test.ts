import { faker } from '@faker-js/faker';
import { HTTP_STATUS, REQUEST_HEADER } from '@shinefold/config';
import { mockStoreAssetRow } from '@shinefold/service/testing/store/fixtures';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';
import {
  SHARE_IMAGE_MEDIA_TYPE,
  SHARE_IMAGE_PATH,
  SHARE_IMAGE_SEARCH_PARAM,
  SHARE_IMAGE_SIZE,
} from '@web/constants/share-image';
import { findHostStoreAsset } from '@web/server/share-image/find-host-store-asset/find-host-store-asset';
import { MOCK_TENANT_BASE_URL } from '@web/testing/shared/tenant/fixtures';
import sharp from 'sharp';

import { GET } from './route';

vi.mock(
  '@web/server/share-image/find-host-store-asset/find-host-store-asset',
  () => ({ findHostStoreAsset: vi.fn() }),
);

faker.seed(8364);

const MOCK_ASSET = mockStoreAssetRow();
const MOCK_FILE_SIZE = { width: 800, height: 800 };
const MOCK_FILE_BACKGROUND = '#808080';
const MOCK_X = '0.2';
const MOCK_Y = '0.85';
const MOCK_CANONICAL_SEARCH = {
  [SHARE_IMAGE_SEARCH_PARAM.X]: MOCK_X,
  [SHARE_IMAGE_SEARCH_PARAM.Y]: MOCK_Y,
  [SHARE_IMAGE_SEARCH_PARAM.VERSION]: MOCK_ASSET.updatedAt.toISOString(),
};

const requestShareImage = (overrides: Partial<Record<string, string>> = {}) => {
  const search = new URLSearchParams({
    ...MOCK_CANONICAL_SEARCH,
    ...overrides,
  });
  return GET(
    new Request(
      `${MOCK_TENANT_BASE_URL}${SHARE_IMAGE_PATH}/${MOCK_ASSET.id}?${search}`,
    ),
    { params: Promise.resolve({ assetId: MOCK_ASSET.id }) },
  );
};

describe('GET /api/share-image/[assetId]', () => {
  beforeEach(async () => {
    const file = await sharp({
      create: {
        ...MOCK_FILE_SIZE,
        channels: 3,
        background: MOCK_FILE_BACKGROUND,
      },
    })
      .png()
      .toBuffer();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Uint8Array(file))),
    );
    vi.mocked(findHostStoreAsset).mockResolvedValue(MOCK_ASSET);
  });

  it('answers a JPEG cut to the share-image size that the CDN keeps', async () => {
    const response = await requestShareImage();

    expect(response.status).toBe(HTTP_STATUS.OK);
    expect(response.headers.get(REQUEST_HEADER.CONTENT_TYPE)).toBe(
      SHARE_IMAGE_MEDIA_TYPE,
    );
    expect(response.headers.get(CACHE_CONTROL_HEADER)).toBe(
      CACHE_CONTROL.PUBLIC_IMMUTABLE_CDN,
    );
    expect(
      await sharp(Buffer.from(await response.arrayBuffer())).metadata(),
    ).toMatchObject({
      width: SHARE_IMAGE_SIZE.WIDTH,
      height: SHARE_IMAGE_SIZE.HEIGHT,
    });
  });

  it('fetches the stored file of the asset', async () => {
    await requestShareImage();

    expect(fetch).toHaveBeenCalledWith(new URL(MOCK_ASSET.url));
  });

  it("answers 404 for an asset that is not the host tenant's own", async () => {
    vi.mocked(findHostStoreAsset).mockResolvedValueOnce(undefined);

    const response = await requestShareImage();

    expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    {
      case: "a version other than the asset's last change",
      overrides: {
        [SHARE_IMAGE_SEARCH_PARAM.VERSION]: faker.date.past().toISOString(),
      },
    },
    {
      case: 'a focal point finer than the share-image precision',
      overrides: { [SHARE_IMAGE_SEARCH_PARAM.X]: `${MOCK_X}0001` },
    },
    {
      case: 'a focal point written in a non-canonical form',
      overrides: { [SHARE_IMAGE_SEARCH_PARAM.Y]: `${MOCK_Y}0` },
    },
    {
      case: 'a focal point outside the image',
      overrides: { [SHARE_IMAGE_SEARCH_PARAM.X]: '1.5' },
    },
  ])('answers 404 for $case without cutting', async ({ overrides }) => {
    const response = await requestShareImage(overrides);

    expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
    expect(fetch).not.toHaveBeenCalled();
  });
});
