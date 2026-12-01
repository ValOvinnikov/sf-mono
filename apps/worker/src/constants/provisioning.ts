import { HTTP_STATUS } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const PROVISIONING_UNIT_MAX_RETRIES = 3;
export const SANITY_RATE_LIMIT_STATUSES: readonly number[] = [
  HTTP_STATUS.TOO_MANY_REQUESTS,
  HTTP_STATUS.SERVICE_UNAVAILABLE,
];
// The unit's three retries then wait 1, 2 and 3 minutes; the cap also bounds Sanity's Retry-After, keeping a sleeping run far from the 30-minute stale threshold.
export const SANITY_RATE_LIMIT_BASE_DELAY_MS = 60_000;
export const SANITY_RATE_LIMIT_MAX_DELAY_MS = 180_000;
export const PROVISIONING_AUDIT_VIA = 'provision-tenant-worker';

export const PROVISION_CLI_RESULT = {
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  ALREADY_IN_PROGRESS: 'ALREADY_IN_PROGRESS',
  NOT_FOUND: 'NOT_FOUND',
} as const;

export type TProvisionCliResult = TValueOf<typeof PROVISION_CLI_RESULT>;
export const UNKNOWN_RUN_ERROR = 'unknown error';
export const PROVISIONING_LOG = {
  BEGIN_FAILED: 'provisioning.begin_failed',
} as const;
