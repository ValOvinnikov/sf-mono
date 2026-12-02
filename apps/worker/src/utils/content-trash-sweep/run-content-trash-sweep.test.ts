import { expireTrashedContentDocuments } from '@shinefold/db/queries/content-documents';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import {
  CONTENT_TRASH_KEPT_DAYS,
  CONTENT_TRASH_LOG,
} from '@worker/constants/content-trash';
import { MOCK_NOW, freezeClock } from '@worker/testing/clock/frozen-clock';
import { MOCK_DB_DOWN } from '@worker/testing/outage/fixtures';
import { logger } from '@worker/utils/logger/logger';

import { runContentTrashSweep } from './run-content-trash-sweep';

vi.mock('@shinefold/db/queries/content-documents');

const MOCK_DELETED_COUNT = 7;

describe(runContentTrashSweep, () => {
  beforeEach(() => {
    freezeClock();
    vi.mocked(expireTrashedContentDocuments).mockResolvedValue(
      MOCK_DELETED_COUNT,
    );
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

  it('logs and answers with how many documents it deleted', async () => {
    const result = await runContentTrashSweep();

    expect(result).toEqual({ deleted: MOCK_DELETED_COUNT });
    expect(logger.info).toHaveBeenCalledWith(CONTENT_TRASH_LOG.SWEPT, {
      deleted: MOCK_DELETED_COUNT,
    });
  });

  it('throws when the delete fails, so the cron sweep logs it', async () => {
    vi.mocked(expireTrashedContentDocuments).mockRejectedValue(
      new Error(MOCK_DB_DOWN),
    );

    await expect(runContentTrashSweep()).rejects.toThrow(MOCK_DB_DOWN);
    expect(logger.info).not.toHaveBeenCalled();
  });
});
