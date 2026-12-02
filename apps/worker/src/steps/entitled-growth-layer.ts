import { toStarterSiteType, type TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { applyGrowthLayer } from '@worker/steps/apply-growth-layer';
import { applyPostgresGrowthLayer } from '@worker/steps/apply-postgres-growth-layer';
import type { TAfterSeed } from '@worker/steps/seed-content';
import { isGrowthLayerEntitled } from '@worker/utils/growth-layer/growth-layer-entitlement';
import { applyPostgresGrowthLayerDeps } from '@worker/utils/step-deps/step-deps';

type TGrowthLayerTenant = Pick<TTenant, 'id' | 'plan' | 'siteType' | 'locale'>;

export async function getEntitledGrowthLayer(
  tenant: TGrowthLayerTenant,
): Promise<TMaybeUndefined<TAfterSeed>> {
  if (!(await isGrowthLayerEntitled(tenant))) return undefined;

  return applyGrowthLayer({
    siteType: toStarterSiteType(tenant.siteType),
    locale: tenant.locale,
  });
}

export async function applyEntitledPostgresGrowthLayer(
  tenant: TGrowthLayerTenant,
): Promise<void> {
  if (!(await isGrowthLayerEntitled(tenant))) return;

  const { id: tenantId, siteType, locale } = tenant;
  await applyPostgresGrowthLayer(
    { tenantId, siteType: toStarterSiteType(siteType), locale },
    applyPostgresGrowthLayerDeps,
  );
}
