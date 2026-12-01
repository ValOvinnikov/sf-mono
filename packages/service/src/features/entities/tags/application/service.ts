import { getTags } from '@shinefold/service/features/entities/tags/adaptor/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createTagsService() {
  return {
    v1: {
      getTags: safeAsync((tenant: TTenantContentContext) => getTags(tenant)),
    },
  };
}
