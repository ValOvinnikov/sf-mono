import type { TMaybeUndefined } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { toPagesAfterFirst } from '@shinefold/utils';

export type TRawPaginationParamsPage = {
  slug: string;
  language: TLocaleIsoCode;
  pageSize: TMaybeUndefined<number>;
  postCount: number;
};

export type TPaginationParam = {
  slug: string;
  language: TLocaleIsoCode;
  page: string;
};

export function toPaginationParams(
  pages: TRawPaginationParamsPage[],
): TPaginationParam[] {
  return pages.flatMap(({ slug, language, pageSize, postCount }) => {
    if (!pageSize) return [];

    return toPagesAfterFirst(postCount, pageSize).map((page) => ({
      slug,
      language,
      page: String(page),
    }));
  });
}
