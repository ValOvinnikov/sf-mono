import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { sanitizeLogMessage } from '@shinefold/insight';
import { GROWTH_LAYER_LOG } from '@worker/constants/growth-layer';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import {
  applyEntitledPostgresGrowthLayer,
  getEntitledGrowthLayer,
} from '@worker/steps/entitled-growth-layer';
import { logger } from '@worker/utils/logger/logger';
import { createTenantWriteClient } from '@worker/utils/tenant-content/tenant-write-client';

import { isFinalStepAttempt, loadTenant } from './run-reported-step';

export async function ensureGrowthLayerApplied(
  tenantId: string,
): Promise<void> {
  'use step';

  try {
    const tenant = await loadTenant(tenantId);
    if (isPostgresContentSource(tenant.contentSource)) {
      await applyEntitledPostgresGrowthLayer(tenant);
      return;
    }

    const growthLayer = await getEntitledGrowthLayer(tenant);
    if (!growthLayer) return;

    await growthLayer(await createTenantWriteClient(tenantId));
  } catch (error) {
    if (isFinalStepAttempt(error)) {
      logger.error(GROWTH_LAYER_LOG.APPLY_FAILED, {
        tenantId,
        error: sanitizeLogMessage(error),
      });
    }
    throw error;
  }
}

ensureGrowthLayerApplied.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
