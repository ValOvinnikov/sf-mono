import {
  TENANT_PROVISIONING_STEP,
  type TTenantProvisioningStep,
} from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';
import { okResult } from '@shinefold/utils/result';
import { PROVISIONING_UNIT_MAX_RETRIES } from '@worker/constants/provisioning';
import { createTenantRevalidateWebhook } from '@worker/steps/create-revalidate-webhook';
import { mapTenantDomain } from '@worker/steps/map-domain';
import { persistTenantSanityToken } from '@worker/steps/persist-sanity-token';
import {
  getProvisionEnv,
  type TProvisionEnv,
} from '@worker/utils/provision-env/provision-env';

import { ensureSanityProject } from './ensure-sanity-project';
import { reactivateTenantForRun } from './reactivate-tenant-for-run';
import {
  loadTenant,
  runReportedStep,
  type TUnitContext,
  type TUnitResult,
} from './run-reported-step';
import { waitOutSanityRateLimit } from './wait-out-sanity-rate-limit';

type TInfrastructurePhase = {
  step: TTenantProvisioningStep;
  run: () => Promise<void>;
};

function sanityPhases(
  tenantId: string,
  env: TProvisionEnv,
): TInfrastructurePhase[] {
  let tenant: TTenant;
  return [
    {
      step: TENANT_PROVISIONING_STEP.SANITY_PROJECT,
      run: async () => {
        tenant = await ensureSanityProject(
          await reactivateTenantForRun(tenantId),
          env,
        );
      },
    },
    {
      step: TENANT_PROVISIONING_STEP.PERSIST_TOKEN,
      run: () => persistTenantSanityToken(tenant, env.productName),
    },
    {
      step: TENANT_PROVISIONING_STEP.CREATE_WEBHOOK,
      run: async () => {
        await createTenantRevalidateWebhook(tenant, env);
      },
    },
    {
      step: TENANT_PROVISIONING_STEP.MAP_DOMAIN,
      run: () => mapTenantDomain(tenant.primaryDomain, env),
    },
  ];
}

function postgresPhases(
  tenantId: string,
  env: TProvisionEnv,
): TInfrastructurePhase[] {
  return [
    {
      step: TENANT_PROVISIONING_STEP.MAP_DOMAIN,
      run: async () => {
        const { primaryDomain } = await reactivateTenantForRun(tenantId);
        await mapTenantDomain(primaryDomain, env);
      },
    },
  ];
}

export async function ensureInfrastructure(
  tenantId: string,
  ctx: TUnitContext,
): Promise<TUnitResult> {
  'use step';

  const env = getProvisionEnv();
  const { contentSource } = await loadTenant(tenantId);
  const phases = isPostgresContentSource(contentSource)
    ? postgresPhases(tenantId, env)
    : sanityPhases(tenantId, env);

  for (const { step, run } of phases) {
    const result = await runReportedStep({
      tenantId,
      ctx,
      step,
      run: () => waitOutSanityRateLimit(run, ctx),
    });
    if (!result.ok) return result;
  }
  return okResult();
}

ensureInfrastructure.maxRetries = PROVISIONING_UNIT_MAX_RETRIES;
