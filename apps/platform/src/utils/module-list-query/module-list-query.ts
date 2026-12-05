import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import {
  MODULE_LIST_FILTER,
  MODULE_LIST_SEARCH_PARAM,
  MODULE_USAGE,
  type TModuleListFilter,
} from '@platform/constants/module-list';
import {
  listHref,
  type TListFilterParam,
} from '@platform/utils/content-list-query/content-list-query';
import {
  firstSearchParam,
  parseListSearch,
} from '@platform/utils/list-search-param/list-search-param';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TSearchParam } from '@shinefold/config/types';
import { z } from 'zod';

export type TModuleListQuery = {
  filter: TModuleListFilter;
  search: string;
  language?: TLocaleBcp47Tag;
};

export type TModuleListSearchParams = {
  usage?: TSearchParam;
  status?: TSearchParam;
  search?: TSearchParam;
};

const usageSchema = z.enum(MODULE_USAGE).catch(MODULE_USAGE.ALL);

const parseModuleListFilter = ({
  usage,
  status,
}: TModuleListSearchParams): TModuleListFilter =>
  firstSearchParam(status) === CONTENT_LIST_STATUS.UNTRANSLATED
    ? MODULE_LIST_FILTER.UNTRANSLATED
    : usageSchema.parse(firstSearchParam(usage));

export const parseModuleListQuery = ({
  search,
  ...filterParams
}: TModuleListSearchParams): TModuleListQuery => ({
  filter: parseModuleListFilter(filterParams),
  search: parseListSearch(search),
});

export const moduleListFilter: TListFilterParam = {
  param: MODULE_LIST_SEARCH_PARAM.USAGE,
  all: MODULE_LIST_FILTER.ALL,
  paramByValue: {
    [MODULE_LIST_FILTER.UNTRANSLATED]: CONTENT_LIST_SEARCH_PARAM.STATUS,
  },
};

export const moduleListHref = (
  listPath: string,
  { filter, ...location }: TModuleListQuery,
): string => listHref(listPath, moduleListFilter, { filter, ...location });
