import {
  CONTENT_LIST_FILTER_STATUSES,
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { countPages } from '@platform/utils/pagination/pagination';
import { LOCALE_BCP47_TAGS, type TLocaleIsoCode } from '@shinefold/config';
import { mapToObj } from 'remeda';

export type TContentListPage = {
  rows: TContentListRow[];
  counts: Record<TContentListStatus, number>;
  total: number;
  page: number;
  totalPages: number;
};

const hasStatus = (status: TContentListStatus) => (row: TContentListRow) =>
  status === CONTENT_LIST_STATUS.ALL || row.status === status;

export const toContentListPage = (
  rows: readonly TContentListRow[],
  { status, search, page }: TContentListQuery,
  locale: TLocaleIsoCode,
): TContentListPage => {
  const tag = LOCALE_BCP47_TAGS[locale];
  const needle = search.toLocaleLowerCase(tag);
  const searched = rows.filter(
    ({ title }) => !needle || title?.toLocaleLowerCase(tag).includes(needle),
  );
  const filtered = searched.filter(hasStatus(status));
  const totalPages = countPages(filtered.length, CONTENT_LIST_PAGE_SIZE);
  const shownPage = Math.min(page, totalPages);
  const start = (shownPage - 1) * CONTENT_LIST_PAGE_SIZE;

  return {
    rows: filtered.slice(start, start + CONTENT_LIST_PAGE_SIZE),
    counts: mapToObj(CONTENT_LIST_FILTER_STATUSES, (filterStatus) => [
      filterStatus,
      searched.filter(hasStatus(filterStatus)).length,
    ]),
    total: filtered.length,
    page: shownPage,
    totalPages,
  };
};
