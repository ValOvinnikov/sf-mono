import { getNavigation } from '@shinefold/service/features/global/navigation/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createNavigationService() {
  return {
    v1: {
      getNavigation: safeAsync((tenant: TTenantContentContext) =>
        getNavigation(tenant),
      ),
    },
  };
}
