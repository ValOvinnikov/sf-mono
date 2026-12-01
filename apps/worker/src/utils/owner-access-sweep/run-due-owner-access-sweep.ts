import {
  OWNER_ACCESS_LOG,
  OWNER_ACCESS_SWEEP_DEFAULT_INTERVAL_HOURS,
} from '@worker/constants/owner-access';
import { logger } from '@worker/utils/logger/logger';
import { ownerAccessSweepEnv } from '@worker/utils/owner-access-sweep-env/owner-access-sweep-env';

import {
  runOwnerAccessSweep,
  type TOwnerAccessSweepResult,
} from './run-owner-access-sweep';

export type TOwnerAccessSweepSkipped = { skipped: true };

export async function runDueOwnerAccessSweep(): Promise<
  TOwnerAccessSweepResult | TOwnerAccessSweepSkipped
> {
  const intervalHours =
    ownerAccessSweepEnv.OWNER_ACCESS_SWEEP_INTERVAL_HOURS ??
    OWNER_ACCESS_SWEEP_DEFAULT_INTERVAL_HOURS;
  const hour = new Date().getUTCHours();
  if (hour % intervalHours !== 0) {
    logger.info(OWNER_ACCESS_LOG.SWEEP_SKIPPED, { hour, intervalHours });
    return { skipped: true };
  }
  return runOwnerAccessSweep();
}
