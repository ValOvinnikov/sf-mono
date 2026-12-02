import { faker } from '@faker-js/faker';
import { listUnrecordedContentAssetUrls } from '@shinefold/db/queries/content-assets';
import { list } from '@vercel/blob';
import { CONTENT_MEDIA_BLOB_PREFIX } from '@worker/constants/content-trash';
import {
  MOCK_BLOB_CURSOR,
  MOCK_BLOB_TOKEN,
  mockListBlobPage,
  mockListedBlob,
} from '@worker/testing/blob/fixtures';
import { MOCK_NOW, MOCK_ONE_HOUR_MS } from '@worker/testing/clock/frozen-clock';

import { listUnrecordedUploads } from './list-unrecorded-uploads';

vi.mock('@vercel/blob');
vi.mock('@shinefold/db/queries/content-assets');

const MOCK_BEFORE_CUTOFF = new Date(MOCK_NOW.getTime() - MOCK_ONE_HOUR_MS);
const MOCK_AFTER_CUTOFF = new Date(MOCK_NOW.getTime() + MOCK_ONE_HOUR_MS);

describe(listUnrecordedUploads, () => {
  beforeEach(() => {
    vi.mocked(listUnrecordedContentAssetUrls).mockImplementation(
      async (urls) => urls,
    );
  });

  it('pages through the media prefix and answers the files no row holds', async () => {
    const first = mockListedBlob({ uploadedAt: MOCK_BEFORE_CUTOFF });
    const second = mockListedBlob({ uploadedAt: MOCK_BEFORE_CUTOFF });
    vi.mocked(list)
      .mockResolvedValueOnce(mockListBlobPage([first], MOCK_BLOB_CURSOR))
      .mockResolvedValueOnce(mockListBlobPage([second]));

    await expect(
      listUnrecordedUploads(MOCK_NOW, MOCK_BLOB_TOKEN),
    ).resolves.toEqual([first.url, second.url]);
    expect(list).toHaveBeenNthCalledWith(1, {
      prefix: CONTENT_MEDIA_BLOB_PREFIX,
      cursor: undefined,
      token: MOCK_BLOB_TOKEN,
    });
    expect(list).toHaveBeenNthCalledWith(2, {
      prefix: CONTENT_MEDIA_BLOB_PREFIX,
      cursor: MOCK_BLOB_CURSOR,
      token: MOCK_BLOB_TOKEN,
    });
  });

  it('asks only about media files uploaded before the cutoff', async () => {
    const settled = mockListedBlob({ uploadedAt: MOCK_BEFORE_CUTOFF });
    const recent = mockListedBlob({ uploadedAt: MOCK_AFTER_CUTOFF });
    const logo = mockListedBlob({
      uploadedAt: MOCK_BEFORE_CUTOFF,
      pathname: `${CONTENT_MEDIA_BLOB_PREFIX}${faker.string.uuid()}/logo.png`,
    });
    vi.mocked(list).mockResolvedValue(
      mockListBlobPage([settled, recent, logo]),
    );

    await listUnrecordedUploads(MOCK_NOW, MOCK_BLOB_TOKEN);

    expect(listUnrecordedContentAssetUrls).toHaveBeenCalledWith([settled.url]);
  });

  it('keeps the files a row holds', async () => {
    vi.mocked(list).mockResolvedValue(
      mockListBlobPage([mockListedBlob({ uploadedAt: MOCK_BEFORE_CUTOFF })]),
    );
    vi.mocked(listUnrecordedContentAssetUrls).mockResolvedValue([]);

    await expect(
      listUnrecordedUploads(MOCK_NOW, MOCK_BLOB_TOKEN),
    ).resolves.toEqual([]);
  });
});
