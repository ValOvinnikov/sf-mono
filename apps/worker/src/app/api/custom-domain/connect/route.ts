import { HTTP_STATUS } from '@shinefold/config/constants';
import { TENANT_PROVISIONING_STATUS } from '@shinefold/db/constants';
import { getTenantByDomain } from '@shinefold/db/queries/tenant-domains/get-tenant-by-domain';
import { getTenantById } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import { isNull } from '@shinefold/utils/primitives';
import { CUSTOM_DOMAIN_LOG } from '@worker/constants/custom-domain';
import { ENQUEUE_ERROR } from '@worker/constants/enqueue-error';
import { customDomainRequestBodySchema } from '@worker/utils/custom-domain-request/custom-domain-request';
import { env } from '@worker/utils/env/env';
import { logger } from '@worker/utils/logger/logger';
import {
  readSignedRequest,
  respond,
  respondError,
} from '@worker/utils/signed-tenant-request/signed-tenant-request';
import { connectCustomDomain } from '@worker/workflows/connect-custom-domain';
import { start } from 'workflow/api';

function isProvisioned({
  contentSource,
  provisioningStatus,
  sanityProjectId,
}: TTenant): boolean {
  return isPostgresContentSource(contentSource)
    ? provisioningStatus === TENANT_PROVISIONING_STATUS.READY
    : !isNull(sanityProjectId);
}

export async function POST(request: Request): Promise<Response> {
  const signed = await readSignedRequest(
    request,
    customDomainRequestBodySchema,
    env.WORKER_ENQUEUE_SECRET,
  );
  if (!signed.ok) return signed.error;
  const { tenantId, domain } = signed.data;

  try {
    const tenant = await getTenantById(tenantId);
    if (!tenant) {
      return respondError(HTTP_STATUS.NOT_FOUND, ENQUEUE_ERROR.NOT_FOUND);
    }
    if (!isProvisioned(tenant)) {
      return respondError(HTTP_STATUS.CONFLICT, ENQUEUE_ERROR.NOT_PROVISIONED);
    }
    if ((await getTenantByDomain(domain))?.id !== tenantId) {
      return respondError(
        HTTP_STATUS.CONFLICT,
        ENQUEUE_ERROR.DOMAIN_NOT_ASSIGNED,
      );
    }

    const run = await start(connectCustomDomain, [tenantId, domain]);
    return respond(HTTP_STATUS.ACCEPTED, { runId: run.runId });
  } catch (error) {
    logger.error(CUSTOM_DOMAIN_LOG.CONNECT_START_FAILED, {
      tenantId,
      domain,
      error: sanitizeLogMessage(error),
    });
    return respondError(
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ENQUEUE_ERROR.SERVER_ERROR,
    );
  }
}
