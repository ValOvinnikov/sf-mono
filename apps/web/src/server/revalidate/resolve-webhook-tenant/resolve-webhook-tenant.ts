import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import { HTTP_STATUS } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import type { TTenant } from '@shinefold/db/schema/tenants';
import {
  REVALIDATE_LOG,
  TENANT_LOOKUP_FAILED_MESSAGE,
} from '@web/constants/revalidate';
import { logger } from '@web/utils/logger/logger';
import { NextResponse } from 'next/server';

type TWebhookTenant =
  { refusal: NextResponse } | { tenant: TMaybeUndefined<TTenant> };

/** An unknown or archived tenant ends the request with a refusal. */
export const resolveWebhookTenant = async (
  tenantId: TMaybeUndefined<string>,
  tenantProjectId: TMaybeNull<string>,
): Promise<TWebhookTenant> => {
  if (!tenantId) {
    return { tenant: undefined };
  }

  let tenant;
  try {
    tenant = await queries.tenants.getTenantById(tenantId);
  } catch (error) {
    logger.error(REVALIDATE_LOG.TENANT_BY_ID_LOOKUP_FAILED, {
      tenantId,
      error,
    });
    return {
      refusal: NextResponse.json(
        { message: TENANT_LOOKUP_FAILED_MESSAGE },
        { status: HTTP_STATUS.BAD_GATEWAY },
      ),
    };
  }
  if (!tenant) {
    logger.warn(REVALIDATE_LOG.TENANT_ARCHIVED, { tenantProjectId, tenantId });
    return {
      refusal: NextResponse.json(
        { message: 'Tenant is archived; event ignored.' },
        { status: HTTP_STATUS.OK },
      ),
    };
  }

  return { tenant };
};
