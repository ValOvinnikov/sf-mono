import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';
import {
  MODULE_LIST_SEARCH_PARAM,
  MODULE_USAGE,
  type TModuleUsage,
} from '@platform/constants/module-list';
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

export const moduleListHref = (
  listPath: string,
  { usage, search, language }: TModuleListQuery,
): string => {
  const params = new URLSearchParams();
  if (usage !== MODULE_USAGE.ALL) {
    params.set(MODULE_LIST_SEARCH_PARAM.USAGE, usage);
  }
  if (search) params.set(CONTENT_LIST_SEARCH_PARAM.SEARCH, search);
  if (language) params.set(CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE, language);
  const query = params.toString();

  return query ? `${listPath}?${query}` : listPath;
};
