import { getNewsletter } from '@shinefold/service/features/modules/newsletter/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createNewsletterModuleService() {
  return {
    v1: {
      getNewsletter: safeAsync((id: string, tenant: TTenantContentContext) =>
        getNewsletter(id, tenant),
      ),
    },
  };
}
