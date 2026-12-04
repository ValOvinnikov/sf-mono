import { MEDIA_LIST_SEARCH_PARAM } from '@platform/constants/media';
import {
  firstSearchParam,
  parseListSearch,
} from '@platform/utils/list-search-param/list-search-param';
import { parsePage } from '@platform/utils/pagination/pagination';
import {
  MEDIA_SORT,
  MEDIA_USAGE,
  type TMediaSort,
  type TMediaUsage,
} from '@shinefold/config/constants';
import type { TSearchParam } from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { z } from 'zod';

export type TMediaListQuery = {
  search: string;
  sort: TMediaSort;
  usage: TMediaUsage;
  page: number;
  image?: string;
};

export type TMediaListSearchParams = Partial<
  Record<TValueOf<typeof MEDIA_LIST_SEARCH_PARAM>, TSearchParam>
>;

const sortSchema = z.enum(MEDIA_SORT).catch(MEDIA_SORT.NEWEST);

const usageSchema = z.enum(MEDIA_USAGE).catch(MEDIA_USAGE.ALL);

const imageSchema = z.string().trim().min(1).optional().catch(undefined);

export const parseMediaListQuery = ({
  search,
  sort,
  usage,
  page,
  image,
}: TMediaListSearchParams): TMediaListQuery => ({
  search: parseListSearch(search),
  sort: sortSchema.parse(firstSearchParam(sort)),
  usage: usageSchema.parse(firstSearchParam(usage)),
  page: parsePage(firstSearchParam(page)),
  image: imageSchema.parse(firstSearchParam(image)),
});

export const mediaListHref = (
  basePath: string,
  {
    search = '',
    sort = MEDIA_SORT.NEWEST,
    usage = MEDIA_USAGE.ALL,
    page = 1,
    image,
  }: Partial<TMediaListQuery> = {},
): string => {
  const params = new URLSearchParams();
  if (search) params.set(MEDIA_LIST_SEARCH_PARAM.SEARCH, search);
  if (sort !== MEDIA_SORT.NEWEST)
    params.set(MEDIA_LIST_SEARCH_PARAM.SORT, sort);
  if (usage !== MEDIA_USAGE.ALL)
    params.set(MEDIA_LIST_SEARCH_PARAM.USAGE, usage);
  if (page > 1) params.set(MEDIA_LIST_SEARCH_PARAM.PAGE, String(page));
  if (image) params.set(MEDIA_LIST_SEARCH_PARAM.IMAGE, image);
  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
};

export const mediaGridHref = (basePath: string, listQuery: TMediaListQuery) =>
  mediaListHref(basePath, { ...listQuery, image: undefined });
