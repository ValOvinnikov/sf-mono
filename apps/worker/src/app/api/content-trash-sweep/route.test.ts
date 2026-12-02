import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import { cronRequest } from '@worker/testing/cron/fixtures';
import { MOCK_WORKER_ORIGIN } from '@worker/testing/enqueue/fixtures';
import { runContentTrashSweep } from '@worker/utils/content-trash-sweep/run-content-trash-sweep';
import { runCronSweep } from '@worker/utils/cron-request/cron-request';

import { GET } from './route';

vi.mock('@worker/utils/cron-request/cron-request');

describe('GET /api/content-trash-sweep', () => {
  it('runs the content-trash sweep as a cron sweep under its own events', async () => {
    const request = cronRequest(
      `${MOCK_WORKER_ORIGIN}/api/content-trash-sweep`,
    );

    await GET(request);

    expect(runCronSweep).toHaveBeenCalledWith(
      request,
      {
        notConfigured: CONTENT_TRASH_LOG.SWEEP_NOT_CONFIGURED,
        failed: CONTENT_TRASH_LOG.SWEEP_FAILED,
      },
      runContentTrashSweep,
    );
  });
});
