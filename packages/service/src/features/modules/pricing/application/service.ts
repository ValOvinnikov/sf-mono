import { getPricingModule } from '@shinefold/service/features/modules/pricing/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createPricingModuleService() {
  return {
    v1: {
      getPricingModule: safeAsync((id: string, tenant: TTenantContentContext) =>
        getPricingModule(id, tenant),
      ),
    },
  };
}
