import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import { okResult } from '@shinefold/utils/result';
import { OWNER_ACCESS_LOG } from '@worker/constants/owner-access';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import { logger } from '@worker/utils/logger/logger';
import {
  findOwner,
  loadOwnerAccessTarget,
} from '@worker/utils/owner-access/owner-access-target';
import { sendOwnerInvite } from '@worker/utils/owner-access/owner-invite';

import {
  isFinalStepAttempt,
  loadTenant,
  type TUnitContext,
  type TUnitResult,
} from './run-reported-step';

export async function inviteOwner(
  tenantId: string,
  ctx: TUnitContext,
): Promise<TUnitResult> {
  'use step';

  try {
    const { contentSource } = await loadTenant(tenantId);
    if (isPostgresContentSource(contentSource)) return okResult();
    const target = await loadOwnerAccessTarget(tenantId);
    const owner = await findOwner(target);
    if (!owner) await sendOwnerInvite(target, { replaceExisting: false });
  } catch (error) {
    if (!isFinalStepAttempt(error, ctx)) throw error;
    logger.error(OWNER_ACCESS_LOG.INVITE_FAILED, {
      tenantId,
      runId: ctx.runId,
      error: sanitizeLogMessage(error),
    });
  }
  return okResult();
}

inviteOwner.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
