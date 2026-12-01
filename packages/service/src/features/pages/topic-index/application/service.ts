import { getIndexPage } from '@shinefold/service/features/pages/topic-index/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createTopicIndexService() {
  return {
    v1: {
      getIndexPage: safeAsync((tenant: TTenantContentContext) =>
        getIndexPage(tenant),
      ),
    },
  };
}
