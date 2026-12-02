import { faker } from '@faker-js/faker';
import { HTTP_STATUS, MEDIA_TYPE, REQUEST_HEADER } from '@shinefold/config';
import { mockStoreAssetRow } from '@shinefold/service/testing/store/fixtures';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';
import {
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
const OUT_OF_RANGE = '1.5';

const requestShareImage = (search: Record<string, string> = {}) =>
  GET(
    new Request(
      `${MOCK_TENANT_BASE_URL}${SHARE_IMAGE_PATH}/${MOCK_ASSET.id}?${new URLSearchParams(search)}`,
    ),
    { params: Promise.resolve({ assetId: MOCK_ASSET.id }) },
  );

describe('GET /api/share-image/[assetId]', () => {
  beforeEach(async () => {
    const file = await sharp({
      create: { ...MOCK_FILE_SIZE, channels: 3, background: '#808080' },
    })
      .png()
      .toBuffer();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Uint8Array(file))),
    );
    vi.mocked(findHostStoreAsset).mockResolvedValue(MOCK_ASSET);
  });

  it('answers a long-lived JPEG cut to the share-image size', async () => {
    const response = await requestShareImage({
      [SHARE_IMAGE_SEARCH_PARAM.X]: '0.2',
      [SHARE_IMAGE_SEARCH_PARAM.Y]: '0.8',
      [SHARE_IMAGE_SEARCH_PARAM.VERSION]: faker.date.recent().toISOString(),
    });

    expect(response.status).toBe(HTTP_STATUS.OK);
    expect(response.headers.get(REQUEST_HEADER.CONTENT_TYPE)).toBe(
      MEDIA_TYPE.JPEG,
    );
    expect(response.headers.get(CACHE_CONTROL_HEADER)).toBe(
      CACHE_CONTROL.PUBLIC_IMMUTABLE,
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

  it.each([SHARE_IMAGE_SEARCH_PARAM.X, SHARE_IMAGE_SEARCH_PARAM.Y])(
    'answers 400 for a focal point %s outside the image',
    async (param) => {
      const response = await requestShareImage({ [param]: OUT_OF_RANGE });

      expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
    },
  );
});
