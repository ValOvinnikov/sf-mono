import {
  CONTENT_LIST_FILTER_STATUSES,
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import {
  slicePage,
  type TPageSlice,
} from '@platform/utils/pagination/pagination';
import { LOCALE_BCP47_TAGS, type TLocaleIsoCode } from '@shinefold/config';
import { mapToObj } from 'remeda';

export type TContentListPage = TPageSlice<TContentListRow> & {
  counts: Record<TContentListStatus, number>;
  total: number;
  sectionTotal: number;
};

type TContentListSearchScope = {
  locale: TLocaleIsoCode;
  untitledTitle: (type: string) => string;
};

const hasStatus = (status: TContentListStatus) => (row: TContentListRow) =>
  status === CONTENT_LIST_STATUS.ALL || row.status === status;

export const toContentListPage = (
  rows: readonly TContentListRow[],
  { status, search, page }: TContentListQuery,
  { locale, untitledTitle }: TContentListSearchScope,
): TContentListPage => {
  const tag = LOCALE_BCP47_TAGS[locale];
  const needle = search.toLocaleLowerCase(tag);
  const searched = rows.filter(({ title, type }) =>
    (title ?? untitledTitle(type)).toLocaleLowerCase(tag).includes(needle),
  );
  const filtered = searched.filter(hasStatus(status));

  return {
    ...slicePage(filtered, page, CONTENT_LIST_PAGE_SIZE),
    counts: mapToObj(CONTENT_LIST_FILTER_STATUSES, (filterStatus) => [
      filterStatus,
      searched.filter(hasStatus(filterStatus)).length,
    ]),
    total: filtered.length,
    sectionTotal: rows.length,
  };
};
