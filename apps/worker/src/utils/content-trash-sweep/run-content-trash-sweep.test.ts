import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { expireTrashedContentDocuments } from '@shinefold/db/queries/content-documents';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import { MOCK_BLOB_TOKEN } from '@worker/testing/blob/fixtures';
import { MOCK_NOW, freezeClock } from '@worker/testing/clock/frozen-clock';
import { MOCK_DB_DOWN } from '@worker/testing/outage/fixtures';
import { env as mockEnv } from '@worker/utils/env/__mocks__/env';
import { logger } from '@worker/utils/logger/logger';

import { runContentMediaSweep } from './run-content-media-sweep';
import { runContentTrashSweep } from './run-content-trash-sweep';

vi.mock('@shinefold/db/queries/content-documents');
vi.mock('@worker/utils/env/env');
vi.mock('./run-content-media-sweep');

const MOCK_DELETED_COUNT = 7;
const MOCK_MEDIA_RESULT = { imagesExpired: 3, unrecordedFilesDeleted: 2 };

describe(runContentTrashSweep, () => {
  beforeEach(() => {
    freezeClock();
    mockEnv.BLOB_READ_WRITE_TOKEN = MOCK_BLOB_TOKEN;
    vi.mocked(expireTrashedContentDocuments).mockResolvedValue(
      MOCK_DELETED_COUNT,
    );
    vi.mocked(runContentMediaSweep).mockResolvedValue(MOCK_MEDIA_RESULT);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('deletes the documents trashed before the kept window', async () => {
    await runContentTrashSweep();

    expect(expireTrashedContentDocuments).toHaveBeenCalledWith(
      daysBefore(MOCK_NOW, CONTENT_TRASH_KEPT_DAYS),
    );
  });

  it('sweeps images and answers with every count', async () => {
    await expect(runContentTrashSweep()).resolves.toEqual({
      deleted: MOCK_DELETED_COUNT,
      media: MOCK_MEDIA_RESULT,
    });
    expect(runContentMediaSweep).toHaveBeenCalledWith(
      MOCK_NOW,
      MOCK_BLOB_TOKEN,
    );
    expect(logger.info).toHaveBeenCalledWith(CONTENT_TRASH_LOG.SWEPT, {
      deleted: MOCK_DELETED_COUNT,
    });
  });

  it('still expires documents and logs the skipped image steps without a Blob token', async () => {
    mockEnv.BLOB_READ_WRITE_TOKEN = undefined;

    await expect(runContentTrashSweep()).resolves.toEqual({
      deleted: MOCK_DELETED_COUNT,
      media: null,
    });
    expect(runContentMediaSweep).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_TRASH_LOG.BLOB_NOT_CONFIGURED,
    );
  });

  it('throws when the delete fails, so the cron sweep logs it', async () => {
    vi.mocked(expireTrashedContentDocuments).mockRejectedValue(
      new Error(MOCK_DB_DOWN),
    );

    await expect(runContentTrashSweep()).rejects.toThrow(MOCK_DB_DOWN);
    expect(logger.info).not.toHaveBeenCalled();
  });
});
