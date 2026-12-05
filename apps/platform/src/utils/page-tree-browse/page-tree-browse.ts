import {
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import {
  PAGE_TREE_SORT,
  type TPageTreeSort,
} from '@platform/constants/page-tree';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { sortPagesByTitle } from '@platform/utils/page-tree-forest/page-tree-forest';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { isString } from '@shinefold/utils/primitives';
import { mapToObj, sortBy } from 'remeda';

export type TFoundPage = {
  row: TPageTreeRow;
  ancestors: readonly TPageTreeRow[];
};

export type TPageSearch = {
  search: string;
  locale: TLocaleIsoCode;
  titleOf: (row: TPageTreeRow) => string;
};

export const flattenPages = (
  rows: readonly TPageTreeRow[],
  ancestors: readonly TPageTreeRow[] = [],
): TFoundPage[] =>
  rows.flatMap((row) => [
    { row, ancestors },
    ...flattenPages(row.children, [...ancestors, row]),
  ]);

export const hasPageStatus =
  (status: TContentListStatus) =>
  ({ row }: TFoundPage): boolean => {
    if (status === CONTENT_LIST_STATUS.ALL) return true;
    if (status === CONTENT_LIST_STATUS.UNTRANSLATED) {
      return isUntranslatedPage(row);
    }

    return row.status === status;
  };

export const countPageStatuses = <TStatus extends TContentListStatus>(
  rows: readonly TPageTreeRow[],
  statuses: readonly TStatus[],
): Record<TStatus, number> => {
  const pages = flattenPages(rows);

  return mapToObj(statuses, (status) => [
    status,
    pages.filter(hasPageStatus(status)).length,
  ]);
};

export const matchesPageSearch =
  ({ search, locale, titleOf }: TPageSearch) =>
  ({ row }: TFoundPage): boolean =>
    matchesTitleSearch(titleOf(row), search, locale) ||
    (isString(row.address) && matchesTitleSearch(row.address, search, locale));

export const sortTopLevelPages = (
  rows: readonly TPageTreeRow[],
  sort: TPageTreeSort,
): TPageTreeRow[] =>
  sort === PAGE_TREE_SORT.TITLE
    ? sortPagesByTitle(rows)
    : sortBy(rows, [({ updatedAt }) => updatedAt.getTime(), 'desc']);
