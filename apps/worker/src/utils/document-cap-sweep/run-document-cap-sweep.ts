import type { TValueOf } from '@shinefold/config/utils';
import { countPagesAndPostsPerTenant } from '@shinefold/db/queries/content-documents';
import { listActiveTenants } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import {
  DOCUMENT_CAP_CHECK,
  DOCUMENT_CAP_LOG,
} from '@worker/constants/document-cap';
import { logger } from '@worker/utils/logger/logger';

import { checkTenantContentCeiling } from './check-tenant-content-ceiling';
import { checkTenantDocumentCap } from './check-tenant-document-cap';

export type TDocumentCapSweepResult = {
  checked: number;
  nearing: number;
  failed: number;
};

function checkTenant(
  tenant: TTenant,
  pagesAndPostsByTenantId: ReadonlyMap<string, number>,
): Promise<TValueOf<typeof DOCUMENT_CAP_CHECK>> {
  if (!isPostgresContentSource(tenant.contentSource)) {
    return checkTenantDocumentCap(tenant);
  }
  return checkTenantContentCeiling(
    tenant.id,
    pagesAndPostsByTenantId.get(tenant.id) ?? 0,
  );
}

export async function runDocumentCapSweep(): Promise<TDocumentCapSweepResult> {
  const [tenants, pagesAndPostsCounts] = await Promise.all([
    listActiveTenants(),
    countPagesAndPostsPerTenant(),
  ]);
  const pagesAndPostsByTenantId = new Map(
    pagesAndPostsCounts.map(({ tenantId, documentCount }) => [
      tenantId,
      documentCount,
    ]),
  );
  const result: TDocumentCapSweepResult = { checked: 0, nearing: 0, failed: 0 };

  for (const tenant of tenants) {
    try {
      const outcome = await checkTenant(tenant, pagesAndPostsByTenantId);
      if (outcome === DOCUMENT_CAP_CHECK.SKIPPED) continue;
      result.checked++;
      if (outcome === DOCUMENT_CAP_CHECK.NEARING) result.nearing++;
    } catch (error) {
      result.failed++;
      logger.error(DOCUMENT_CAP_LOG.SWEEP_TENANT_FAILED, {
        tenantId: tenant.id,
        error: sanitizeLogMessage(error),
      });
    }
  }

  logger.info(DOCUMENT_CAP_LOG.SWEEP_FINISHED, result);
  return result;
}
