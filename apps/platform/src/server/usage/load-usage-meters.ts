import 'server-only';

import { USAGE_LOG } from '@platform/constants/usage';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

import {
  meterSources,
  type TUsageLinks,
  type TUsageMeterRow,
  type TUsageMeterSource,
} from './usage-meter-sources';

const readMeter = async (
  tenantId: string,
  { read, ...row }: TUsageMeterSource,
): Promise<TUsageMeterRow> => {
  try {
    return { ...row, ...(await read()) };
  } catch (error) {
    logger.error(USAGE_LOG.METER_READ_FAILED, {
      tenantId,
      meter: row.meter,
      ...toLoggableError(error),
    });
    return { ...row, reading: undefined, pausedPostNeeds: undefined };
  }
};

export const loadUsageMeters = (
  tenant: TPlatformTenant,
  links: TUsageLinks,
): Promise<TUsageMeterRow[]> =>
  Promise.all(
    meterSources(tenant, links).map((source) => readMeter(tenant.id, source)),
  );
