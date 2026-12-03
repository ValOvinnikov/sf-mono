import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import type { TPageModuleRef } from '@shinefold/service/shared/expressions/module/page-modules';
import {
  toPaginationParams,
  type TPaginationParam,
} from '@shinefold/service/shared/transformers/pagination/to-pagination-params';

import { getFirstPostListPageSizes } from './page-sizes';

type TPaginatedPage = {
  slug: string;
  language: TLocaleIsoCode;
  postCount: number;
  moduleRefs: TPageModuleRef[];
};

export async function getPaginationParamsWithPageSizes(
  pages: TPaginatedPage[],
  tenant: TTenantContentContext,
): Promise<TPaginationParam[]> {
  const pageSizes = await getFirstPostListPageSizes(
    pages.map(({ moduleRefs }) => moduleRefs),
    tenant,
  );

  return toPaginationParams(
    pages.map(({ slug, language, postCount }, index) => ({
      slug,
      language,
      postCount,
      pageSize: pageSizes[index] ?? null,
    })),
  );
}
