import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import { runContentTrashSweep } from '@worker/utils/content-trash-sweep/run-content-trash-sweep';
import { runCronSweep } from '@worker/utils/cron-request/cron-request';

export async function GET(request: Request): Promise<Response> {
  return runCronSweep(
    request,
    {
      notConfigured: CONTENT_TRASH_LOG.SWEEP_NOT_CONFIGURED,
      failed: CONTENT_TRASH_LOG.SWEEP_FAILED,
    },
    runContentTrashSweep,
  );
}
