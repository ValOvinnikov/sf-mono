import { getFooter } from '@shinefold/service/features/global/footer/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createFooterService() {
  return {
    v1: {
      getFooter: safeAsync((tenant: TTenantContentContext) =>
        getFooter(tenant),
      ),
    },
  };
}
