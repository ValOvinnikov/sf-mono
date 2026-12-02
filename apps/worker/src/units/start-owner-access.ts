import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import { OWNER_ACCESS_LOG } from '@worker/constants/owner-access';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import { logger } from '@worker/utils/logger/logger';
import { wakeOwnerAccess } from '@worker/utils/owner-access-run/owner-access-run';

import {
  isFinalStepAttempt,
  loadTenant,
  type TUnitContext,
} from './run-reported-step';

export async function startOwnerAccess(
  tenantId: string,
  ctx: TUnitContext,
): Promise<void> {
  'use step';

  try {
    const { contentSource } = await loadTenant(tenantId);
    if (isPostgresContentSource(contentSource)) return;
    await wakeOwnerAccess(tenantId);
  } catch (error) {
    if (!isFinalStepAttempt(error, ctx)) throw error;
    logger.error(OWNER_ACCESS_LOG.START_FAILED, {
      tenantId,
      runId: ctx.runId,
      error: sanitizeLogMessage(error),
    });
  }
}

startOwnerAccess.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
