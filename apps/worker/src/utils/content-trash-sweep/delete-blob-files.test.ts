import { faker } from '@faker-js/faker';
import { del } from '@vercel/blob';
import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import {
  MOCK_BLOB_DELETE_FAILED,
  MOCK_BLOB_TOKEN,
} from '@worker/testing/blob/fixtures';
import { logger } from '@worker/utils/logger/logger';

import { deleteBlobFiles } from './delete-blob-files';

vi.mock('@vercel/blob');

const MOCK_URLS = [faker.internet.url(), faker.internet.url()];

describe(deleteBlobFiles, () => {
  it('deletes each file with the token and counts them', async () => {
    await expect(deleteBlobFiles(MOCK_URLS, MOCK_BLOB_TOKEN)).resolves.toBe(
      MOCK_URLS.length,
    );
    for (const url of MOCK_URLS) {
      expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
    }
  });

  it('logs a failed delete and carries on with the rest', async () => {
    const [failedUrl] = MOCK_URLS;
    vi.mocked(del).mockRejectedValueOnce(new Error(MOCK_BLOB_DELETE_FAILED));

    await expect(deleteBlobFiles(MOCK_URLS, MOCK_BLOB_TOKEN)).resolves.toBe(
      MOCK_URLS.length - 1,
    );
    expect(del).toHaveBeenCalledTimes(MOCK_URLS.length);
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_TRASH_LOG.FILE_DELETE_FAILED,
      { url: failedUrl, error: MOCK_BLOB_DELETE_FAILED },
    );
  });
});
