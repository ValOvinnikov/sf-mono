import { SITE_TYPE } from '@shinefold/config/constants';
import { applyGrowthLayer } from '@worker/steps/apply-growth-layer';
import { applyPostgresGrowthLayer } from '@worker/steps/apply-postgres-growth-layer';
import {
  mockPostgresTenant,
  mockTenant,
  MOCK_TENANT_ID,
} from '@worker/testing/tenant/fixtures';
import { isGrowthLayerEntitled } from '@worker/utils/growth-layer/growth-layer-entitlement';
import { applyPostgresGrowthLayerDeps } from '@worker/utils/step-deps/step-deps';

import {
  applyEntitledPostgresGrowthLayer,
  getEntitledGrowthLayer,
} from './entitled-growth-layer';

vi.mock('@worker/steps/apply-growth-layer');
vi.mock('@worker/steps/apply-postgres-growth-layer');
vi.mock('@worker/utils/step-deps/step-deps');
vi.mock('@worker/utils/growth-layer/growth-layer-entitlement');

const applyLayer = vi.fn();

describe(getEntitledGrowthLayer, () => {
  beforeEach(() => {
    vi.mocked(isGrowthLayerEntitled).mockResolvedValue(true);
    vi.mocked(applyGrowthLayer).mockReturnValue(applyLayer);
  });

  it.each([
    [SITE_TYPE.PORTFOLIO, SITE_TYPE.PORTFOLIO],
    [null, SITE_TYPE.BLANK],
  ])(
    "builds the Growth layer for site type %s as %s in the tenant's locale",
    async (siteType, starterSiteType) => {
      const tenant = mockTenant({ siteType });

      await expect(getEntitledGrowthLayer(tenant)).resolves.toBe(applyLayer);

      expect(isGrowthLayerEntitled).toHaveBeenCalledWith(tenant);
      expect(applyGrowthLayer).toHaveBeenCalledWith({
        siteType: starterSiteType,
        locale: tenant.locale,
      });
    },
  );

  it('builds no layer when the tenant is not entitled to it', async () => {
    vi.mocked(isGrowthLayerEntitled).mockResolvedValue(false);

    await expect(getEntitledGrowthLayer(mockTenant())).resolves.toBeUndefined();

    expect(applyGrowthLayer).not.toHaveBeenCalled();
  });
});

describe(applyEntitledPostgresGrowthLayer, () => {
  beforeEach(() => {
    vi.mocked(isGrowthLayerEntitled).mockResolvedValue(true);
  });

  it.each([
    [SITE_TYPE.BUSINESS, SITE_TYPE.BUSINESS],
    [null, SITE_TYPE.BLANK],
  ])(
    "applies the Growth layer for site type %s as %s to the tenant's Postgres content",
    async (siteType, starterSiteType) => {
      const tenant = mockPostgresTenant({ siteType });

      await applyEntitledPostgresGrowthLayer(tenant);

      expect(isGrowthLayerEntitled).toHaveBeenCalledWith(tenant);
      expect(applyPostgresGrowthLayer).toHaveBeenCalledExactlyOnceWith(
        {
          tenantId: MOCK_TENANT_ID,
          siteType: starterSiteType,
          locale: tenant.locale,
        },
        applyPostgresGrowthLayerDeps,
      );
    },
  );

  it('writes nothing when the tenant is not entitled to the layer', async () => {
    vi.mocked(isGrowthLayerEntitled).mockResolvedValue(false);

    await applyEntitledPostgresGrowthLayer(mockPostgresTenant());

    expect(applyPostgresGrowthLayer).not.toHaveBeenCalled();
  });
});
