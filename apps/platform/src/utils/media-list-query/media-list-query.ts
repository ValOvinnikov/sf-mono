import { MEDIA_SEARCH_MAX_LENGTH } from '@platform/constants/media';
import { firstSearchParam } from '@platform/utils/first-search-param/first-search-param';
import { parsePage } from '@platform/utils/pagination/pagination';
import { MEDIA_SORT, type TMediaSort } from '@shinefold/config/constants';
import type { TSearchParam } from '@shinefold/config/types';
import { z } from 'zod';

export type TMediaListQuery = {
  search: string;
  sort: TMediaSort;
  page: number;
  image?: string;
};

export type TMediaListSearchParams = {
  search?: TSearchParam;
  sort?: TSearchParam;
  page?: TSearchParam;
  image?: TSearchParam;
};

const searchSchema = z
  .string()
  .trim()
  .transform((search) => search.slice(0, MEDIA_SEARCH_MAX_LENGTH))
  .catch('');

const sortSchema = z.enum(MEDIA_SORT).catch(MEDIA_SORT.NEWEST);

const imageSchema = z.string().trim().min(1).optional().catch(undefined);

export const parseMediaListQuery = ({
  search,
  sort,
  page,
  image,
}: TMediaListSearchParams): TMediaListQuery => ({
  search: searchSchema.parse(firstSearchParam(search)),
  sort: sortSchema.parse(firstSearchParam(sort)),
  page: parsePage(firstSearchParam(page)),
  image: imageSchema.parse(firstSearchParam(image)),
});

export const mediaListHref = (
  basePath: string,
  {
    search = '',
    sort = MEDIA_SORT.NEWEST,
    page = 1,
    image,
  }: Partial<TMediaListQuery> = {},
): string => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (sort !== MEDIA_SORT.NEWEST) params.set('sort', sort);
  if (page > 1) params.set('page', String(page));
  if (image) params.set('image', image);
  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
};
