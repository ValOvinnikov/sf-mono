import {
  MODULE_LIST_SEARCH_PARAM,
  MODULE_USAGE,
  type TModuleUsage,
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
  usage: TModuleUsage;
  search: string;
  language?: TLocaleBcp47Tag;
};

export type TModuleListSearchParams = {
  usage?: TSearchParam;
  search?: TSearchParam;
};

const usageSchema = z.enum(MODULE_USAGE).catch(MODULE_USAGE.ALL);

export const parseModuleListQuery = ({
  usage,
  search,
}: TModuleListSearchParams): TModuleListQuery => ({
  usage: usageSchema.parse(firstSearchParam(usage)),
  search: parseListSearch(search),
});

export const moduleUsageFilter: TListFilterParam = {
  param: MODULE_LIST_SEARCH_PARAM.USAGE,
  all: MODULE_USAGE.ALL,
};

export const moduleListHref = (
  listPath: string,
  { usage, ...location }: TModuleListQuery,
): string =>
  listHref(listPath, moduleUsageFilter, { filter: usage, ...location });
