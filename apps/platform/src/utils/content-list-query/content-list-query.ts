import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import {
  CONTENT_LIST_SEARCH_PARAM,
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import {
  firstSearchParam,
  parseListSearch,
} from '@platform/utils/list-search-param/list-search-param';
import { parsePage } from '@platform/utils/pagination/pagination';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TSearchParam } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { z } from 'zod';

export type TContentListQuery = {
  status: TContentListStatus;
  search: string;
  page: number;
  language?: TLocaleBcp47Tag;
};

export type TContentListTarget = {
  tenantId: string;
  section: TEditableContentSection;
  listPath: string;
};

export type TContentListSearchParams = Partial<
  Record<TValueOf<typeof CONTENT_LIST_SEARCH_PARAM>, TSearchParam>
>;

const statusSchema = z.enum(CONTENT_LIST_STATUS).catch(CONTENT_LIST_STATUS.ALL);

export const parseContentListQuery = ({
  status,
  search,
  page,
}: TContentListSearchParams): TContentListQuery => ({
  status: statusSchema.parse(firstSearchParam(status)),
  search: parseListSearch(search),
  page: parsePage(firstSearchParam(page)),
});

export type TListFilterParam = {
  param: string;
  all: string;
  paramByValue?: Partial<Record<string, string>>;
};

export type TListLocation = {
  search: string;
  page?: number;
  language?: TLocaleBcp47Tag;
};

export const contentStatusFilter: TListFilterParam = {
  param: CONTENT_LIST_SEARCH_PARAM.STATUS,
  all: CONTENT_LIST_STATUS.ALL,
};

export const listHref = (
  listPath: string,
  { param, all, paramByValue }: TListFilterParam,
  { filter, search, page = 1, language }: TListLocation & { filter: string },
): string => {
  const params = new URLSearchParams();
  if (filter !== all) params.set(paramByValue?.[filter] ?? param, filter);
  if (search) params.set(CONTENT_LIST_SEARCH_PARAM.SEARCH, search);
  if (page > 1) params.set(CONTENT_LIST_SEARCH_PARAM.PAGE, String(page));
  if (language) params.set(CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE, language);
  const query = params.toString();

  return query ? `${listPath}?${query}` : listPath;
};

export const contentListHref = (
  listPath: string,
  { status, ...location }: TContentListQuery,
): string =>
  listHref(listPath, contentStatusFilter, { filter: status, ...location });
