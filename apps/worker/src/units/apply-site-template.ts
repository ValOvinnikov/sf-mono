import {
  STARTER_PRESET_BY_SITE_TYPE,
  STARTER_TEMPLATE_VERSION,
  toStarterSiteType,
  type TStarterSiteType,
} from '@shinefold/config';
import { TENANT_PROVISIONING_STEP } from '@shinefold/db/constants';
import { insertSiteConfigIfMissing } from '@shinefold/db/queries/site-config';
import { setTenantSiteTemplateVersion } from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import {
  applyEntitledPostgresGrowthLayer,
  getEntitledGrowthLayer,
} from '@worker/steps/entitled-growth-layer';
import { seedTenantContent } from '@worker/steps/seed-content';
import { seedPostgresTenantContent } from '@worker/steps/seed-postgres-content';
import { getProvisionEnv } from '@worker/utils/provision-env/provision-env';
import {
  seedContentDeps,
  seedPostgresContentDeps,
} from '@worker/utils/step-deps/step-deps';

import {
  loadTenant,
  runReportedStep,
  type TUnitContext,
  type TUnitResult,
} from './run-reported-step';

async function seedPostgresContent(
  tenant: TTenant,
  siteType: TStarterSiteType,
): Promise<void> {
  await seedPostgresTenantContent(tenant, siteType, seedPostgresContentDeps);
  await applyEntitledPostgresGrowthLayer(tenant);
}

async function seedSanityTenantContent(
  tenant: TTenant,
  siteType: TStarterSiteType,
): Promise<void> {
  const { productName } = getProvisionEnv();
  const afterSeed = await getEntitledGrowthLayer(tenant);
  await seedTenantContent({
    tenant,
    siteType,
    productName,
    deps: seedContentDeps,
    afterSeed,
  });
}

export async function applySiteTemplate(
  tenantId: string,
  ctx: TUnitContext,
): Promise<TUnitResult> {
  'use step';

  const tenant = await loadTenant(tenantId);
  const siteType = toStarterSiteType(tenant.siteType);

  return runReportedStep({
    tenantId,
    ctx,
    step: TENANT_PROVISIONING_STEP.SEED_CONTENT,
    run: async () => {
      await (isPostgresContentSource(tenant.contentSource)
        ? seedPostgresContent(tenant, siteType)
        : seedSanityTenantContent(tenant, siteType));
      await insertSiteConfigIfMissing(
        tenantId,
        STARTER_PRESET_BY_SITE_TYPE[siteType],
      );
      await setTenantSiteTemplateVersion(tenantId, STARTER_TEMPLATE_VERSION);
    },
  });
}

applySiteTemplate.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
