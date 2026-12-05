import { CONTENT_LIST_SEARCH_PARAM } from '@platform/constants/content-list';

export type TPageHref = (page: number) => string;

export type TPaging = {
  page: number;
  pageHref: TPageHref;
};

export const parsePage = (raw: unknown): number => {
  const page = Number(raw);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
};

export const pagedPath = (path: string, page: number) =>
  page > 1 ? `${path}?${CONTENT_LIST_SEARCH_PARAM.PAGE}=${page}` : path;

export const countPages = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil(total / pageSize));

export type TPageRange = {
  from: number;
  to: number;
  count: number;
};

export type TPageRangeInput = {
  page: number;
  pageSize: number;
  rowCount: number;
  total: number;
};

export const toPageRange = ({
  page,
  pageSize,
  rowCount,
  total,
}: TPageRangeInput): TPageRange => {
  const from = (page - 1) * pageSize + 1;
  return { from, to: from + rowCount - 1, count: total };
};

export type TPageSlice<TRow> = {
  rows: TRow[];
  page: number;
  totalPages: number;
};

export const slicePage = <TRow>(
  rows: readonly TRow[],
  page: number,
  pageSize: number,
): TPageSlice<TRow> => {
  const totalPages = countPages(rows.length, pageSize);
  const shownPage = Math.min(page, totalPages);
  const start = (shownPage - 1) * pageSize;

  return {
    rows: rows.slice(start, start + pageSize),
    page: shownPage,
    totalPages,
  };
};
