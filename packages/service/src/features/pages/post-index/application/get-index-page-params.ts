import { getIndexPagePagination } from '@shinefold/service/features/pages/post-index/adaptor/index-page-params/loader';
import { toIndexPageParams } from '@shinefold/service/features/pages/post-index/adaptor/index-page-params/transformer';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { getFirstPostListPageSizes } from '@shinefold/service/shared/adaptors/post-list-page-size/page-sizes';

export async function getIndexPageParams(
  tenant: TTenantContentContext,
): Promise<{ page: string }[]> {
  const { blogPosts, moduleRefs } = await getIndexPagePagination(tenant);
  const [pageSize = null] = await getFirstPostListPageSizes(
    [moduleRefs],
    tenant,
  );

  return toIndexPageParams({ blogPosts, pageSize });
}
