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
export const POSTGRES_SEEDING_UNAVAILABLE_ERROR =
  'Postgres seeding is not available yet.';
export const PROVISIONING_LOG = {
  BEGIN_FAILED: 'provisioning.begin_failed',
  START_FAILED: 'provisioning.start_failed',
  REPORT_STEP_FAILED: 'provisioning.report_step_failed',
  REPORT_RUN_START_FAILED: 'provisioning.report_run_start_failed',
  REPORT_RUN_FINISH_FAILED: 'provisioning.report_run_finish_failed',
  AUDIT_EVENT_FAILED: 'provisioning.audit_event_failed',
  CLI_MISSING_TENANT_ID: 'provisioning.cli_missing_tenant_id',
  CLI_FINISHED: 'provisioning.cli_finished',
  CLI_OWNER_ACCESS_NOT_STARTED: 'provisioning.cli_owner_access_not_started',
  CLI_FAILED: 'provisioning.cli_failed',
} as const;
