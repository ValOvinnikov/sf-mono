import { TENANTS_LIST_SEARCH_PARAM } from '@platform/constants/tenants-list';
import {
  firstSearchParam,
  parseListSearch,
} from '@platform/utils/list-search-param/list-search-param';
import { parsePage } from '@platform/utils/pagination/pagination';
import {
  SORT_DIRECTION,
  TENANT_SORT_COLUMN,
} from '@shinefold/config/constants';
import type { TSearchParam } from '@shinefold/config/types';
import type { TTenantSort } from '@shinefold/db/queries/tenants/list-tenants';
import { z } from 'zod';

export type TTenantsListQuery = {
  shouldShowArchived: boolean;
  sort: TTenantSort;
  search: string;
  page: number;
};

export type TTenantsListSearchParams = {
  archived?: TSearchParam;
  sort?: TSearchParam;
  direction?: TSearchParam;
  q?: TSearchParam;
  page?: TSearchParam;
};

export const ARCHIVED_PARAM_ON = '1';

export const DEFAULT_TENANTS_SORT: TTenantSort = {
  column: TENANT_SORT_COLUMN.CREATED,
  direction: SORT_DIRECTION.DESCENDING,
};

const sortSchema = z
  .object({
    column: z.enum(TENANT_SORT_COLUMN),
    direction: z.enum(SORT_DIRECTION),
  })
  .catch(DEFAULT_TENANTS_SORT);

export const parseTenantsListQuery = ({
  archived,
  sort,
  direction,
  q,
  page,
}: TTenantsListSearchParams): TTenantsListQuery => ({
  shouldShowArchived: firstSearchParam(archived) === ARCHIVED_PARAM_ON,
  sort: sortSchema.parse({
    column: firstSearchParam(sort),
    direction: firstSearchParam(direction),
  }),
  search: parseListSearch(q),
  page: parsePage(firstSearchParam(page)),
});

export const tenantsListHref = ({
  shouldShowArchived = false,
  sort = DEFAULT_TENANTS_SORT,
  search = '',
  page = 1,
}: Partial<TTenantsListQuery> = {}) => {
  const params = new URLSearchParams();
  if (shouldShowArchived)
    params.set(TENANTS_LIST_SEARCH_PARAM.ARCHIVED, ARCHIVED_PARAM_ON);
  if (
    sort.column !== DEFAULT_TENANTS_SORT.column ||
    sort.direction !== DEFAULT_TENANTS_SORT.direction
  ) {
    params.set(TENANTS_LIST_SEARCH_PARAM.SORT, sort.column);
    params.set(TENANTS_LIST_SEARCH_PARAM.DIRECTION, sort.direction);
  }
  if (search) params.set(TENANTS_LIST_SEARCH_PARAM.SEARCH, search);
  if (page > 1) params.set(TENANTS_LIST_SEARCH_PARAM.PAGE, String(page));
  const query = params.toString();
  return query ? `/tenants?${query}` : '/tenants';
};
