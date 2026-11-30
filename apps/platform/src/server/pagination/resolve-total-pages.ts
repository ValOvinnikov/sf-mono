import {
  countPages,
  type TPageHref,
} from '@platform/utils/pagination/pagination';
import { redirect } from 'next/navigation';

export type TResolveTotalPagesInput = {
  page: number;
  total: number;
  pageSize: number;
  pageHref: TPageHref;
};

export const resolveTotalPages = ({
  page,
  total,
  pageSize,
  pageHref,
}: TResolveTotalPagesInput): number => {
  const totalPages = countPages(total, pageSize);
  if (page > totalPages) redirect(pageHref(totalPages));
  return totalPages;
};
