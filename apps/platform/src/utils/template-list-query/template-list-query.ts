import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import {
  TEMPLATE_KIND_FILTER_ALL,
  TEMPLATE_LIST_SEARCH_PARAM,
} from '@platform/constants/template-list';
import {
  listHref,
  type TListFilterParam,
} from '@platform/utils/content-list-query/content-list-query';
import {
  firstSearchParam,
  parseListSearch,
} from '@platform/utils/list-search-param/list-search-param';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TSearchParam } from '@shinefold/config/types';
import { z } from 'zod';

export type TTemplateKindFilter =
  typeof TEMPLATE_KIND_FILTER_ALL | TTemplateType;

export type TTemplateListQuery = {
  kind: TTemplateKindFilter;
  search: string;
  language?: TLocaleBcp47Tag;
};

export type TTemplateListSearchParams = {
  kind?: TSearchParam;
  search?: TSearchParam;
};

const kindSchema = z
  .enum([TEMPLATE_KIND_FILTER_ALL, ...TEMPLATE_KIND_TYPES])
  .catch(TEMPLATE_KIND_FILTER_ALL);

export const parseTemplateListQuery = ({
  kind,
  search,
}: TTemplateListSearchParams): TTemplateListQuery => ({
  kind: kindSchema.parse(firstSearchParam(kind)),
  search: parseListSearch(search),
});

export const templateKindFilter: TListFilterParam = {
  param: TEMPLATE_LIST_SEARCH_PARAM.KIND,
  all: TEMPLATE_KIND_FILTER_ALL,
};

export const templateListHref = (
  listPath: string,
  { kind, ...location }: TTemplateListQuery,
): string =>
  listHref(listPath, templateKindFilter, { filter: kind, ...location });
