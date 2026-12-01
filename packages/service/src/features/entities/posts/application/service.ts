import { getAllPublishedPosts } from '@shinefold/service/features/entities/posts/adaptor/all-published/loader';
import { getPostsByIds } from '@shinefold/service/features/entities/posts/adaptor/get-by-ids/loader';
import { getPostPublishedAt } from '@shinefold/service/features/entities/posts/adaptor/get-published-at/loader';
import { getPublishedPostsByTag } from '@shinefold/service/features/entities/posts/adaptor/tag-scoped-published/loader';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { safeAsync } from '@shinefold/utils';

export function createPostsService() {
  return {
    v1: {
      getPostsByIds: safeAsync((ids: string[], tenant: TTenantContentContext) =>
        getPostsByIds(ids, tenant),
      ),
      getPostPublishedAt: safeAsync(
        (id: string, tenant: TTenantContentContext) =>
          getPostPublishedAt(id, tenant),
      ),
      getAllPublishedPosts: safeAsync((tenant: TTenantContentContext) =>
        getAllPublishedPosts(tenant),
      ),
      getPublishedPostsByTag: safeAsync(
        (tagId: string, tenant: TTenantContentContext) =>
          getPublishedPostsByTag(tagId, tenant),
      ),
    },
  };
}
