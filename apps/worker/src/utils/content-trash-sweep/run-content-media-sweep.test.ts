import { faker } from '@faker-js/faker';
import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { expireTrashedContentAssets } from '@shinefold/db/queries/content-assets';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import {
  CONTENT_TRASH_LOG,
  UNRECORDED_UPLOAD_KEPT_DAYS,
} from '@worker/constants/content-trash';
import { MOCK_BLOB_TOKEN } from '@worker/testing/blob/fixtures';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';
import { logger } from '@worker/utils/logger/logger';

import { deleteBlobFiles } from './delete-blob-files';
import { listUnrecordedUploads } from './list-unrecorded-uploads';
import {
  runContentMediaSweep,
  type TContentMediaSweepResult,
} from './run-content-media-sweep';

vi.mock('@shinefold/db/queries/content-assets');
vi.mock('./delete-blob-files');
vi.mock('./list-unrecorded-uploads');

const MOCK_EXPIRED_URLS = [faker.internet.url(), faker.internet.url()];
const MOCK_UNRECORDED_URLS = [faker.internet.url()];

describe(runContentMediaSweep, () => {
  let result: TContentMediaSweepResult;

  beforeEach(async () => {
    vi.mocked(expireTrashedContentAssets).mockResolvedValue(MOCK_EXPIRED_URLS);
    vi.mocked(listUnrecordedUploads).mockResolvedValue(MOCK_UNRECORDED_URLS);
    vi.mocked(deleteBlobFiles).mockImplementation(async (urls) => urls.length);
    result = await runContentMediaSweep(MOCK_NOW, MOCK_BLOB_TOKEN);
  });

  it('expires images trashed before the kept window and deletes their files', () => {
    expect(expireTrashedContentAssets).toHaveBeenCalledWith(
      daysBefore(MOCK_NOW, CONTENT_TRASH_KEPT_DAYS),
    );
    expect(deleteBlobFiles).toHaveBeenCalledWith(
      MOCK_EXPIRED_URLS,
      MOCK_BLOB_TOKEN,
    );
  });

  it('deletes the unrecorded uploads older than a day', () => {
    expect(listUnrecordedUploads).toHaveBeenCalledWith(
      daysBefore(MOCK_NOW, UNRECORDED_UPLOAD_KEPT_DAYS),
      MOCK_BLOB_TOKEN,
    );
    expect(deleteBlobFiles).toHaveBeenCalledWith(
      MOCK_UNRECORDED_URLS,
      MOCK_BLOB_TOKEN,
    );
  });

  it('logs and answers with how many images and unrecorded files it deleted', () => {
    expect(result).toEqual({
      imagesExpired: MOCK_EXPIRED_URLS.length,
      unrecordedFilesDeleted: MOCK_UNRECORDED_URLS.length,
    });
    expect(logger.info).toHaveBeenCalledWith(CONTENT_TRASH_LOG.IMAGES_EXPIRED, {
      expired: MOCK_EXPIRED_URLS.length,
      filesDeleted: MOCK_EXPIRED_URLS.length,
    });
    expect(logger.info).toHaveBeenCalledWith(
      CONTENT_TRASH_LOG.UNRECORDED_FILES_DELETED,
      {
        found: MOCK_UNRECORDED_URLS.length,
        deleted: MOCK_UNRECORDED_URLS.length,
      },
    );
  });
});
