import type { TMaybeUndefined } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import type { TPageModuleRef } from '@shinefold/service/shared/expressions/module/page-modules';

import { getPostListPageSizes } from './loader';
import { toFirstPostListPageSize } from './transformer';

export async function getFirstPostListPageSizes(
  moduleRefsByPage: TPageModuleRef[][],
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<number>[]> {
  const idsByPage = moduleRefsByPage.map((refs) =>
    refs.map(({ _ref }) => _ref),
  );
  const ids = [...new Set(idsByPage.flat())];
  const raw = await getPostListPageSizes(ids, tenant);

  return idsByPage.map((moduleIds) => toFirstPostListPageSize(moduleIds, raw));
}
