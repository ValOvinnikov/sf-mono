import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import type { TSkimTenantRequest } from '@web/server/skim/go-live-request/go-live-request';
import { resolveTenantById } from '@web/server/tenant/resolve-tenant/resolve-tenant';
import { respondEmpty } from '@web/utils/empty-response/empty-response';
import { logger } from '@web/utils/logger/logger';
import type { NextResponse } from 'next/server';

export const resolveSkimTenant = async ({
  tenantId,
  postId,
}: TSkimTenantRequest): Promise<TTenant | NextResponse> => {
  let tenant: TMaybeUndefined<TTenant>;
  try {
    tenant = await resolveTenantById(tenantId);
  } catch (error) {
    logger.error(GENERATE_SKIM_LOG.TENANT_RESOLVE_FAILED, {
      tenantId,
      postId,
      error,
    });
    return respondEmpty(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
  if (!tenant) {
    logger.warn(GENERATE_SKIM_LOG.TENANT_NOT_SERVABLE, { tenantId, postId });
    return respondEmpty(HTTP_STATUS.NOT_FOUND);
  }
  return tenant;
};
