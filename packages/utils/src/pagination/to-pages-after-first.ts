import { toTotalPages } from './to-total-pages';

export function toPagesAfterFirst(total: number, pageSize: number): number[] {
  const totalPages = toTotalPages(total, pageSize);

  return Array.from({ length: totalPages - 1 }, (_, index) => index + 2);
}
