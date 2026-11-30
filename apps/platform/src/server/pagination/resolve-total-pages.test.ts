import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { redirect } from 'next/navigation';

import { resolveTotalPages } from './resolve-total-pages';

const MOCK_PAGE_SIZE = 10;
const pageHref = (page: number) => `/items?page=${page}`;

describe(resolveTotalPages, () => {
  const resolveForTwoPages = (page: number) =>
    resolveTotalPages({
      page,
      total: MOCK_PAGE_SIZE + 1,
      pageSize: MOCK_PAGE_SIZE,
      pageHref,
    });

  it('returns the page count while the page is in range', () => {
    const totalPages = resolveForTwoPages(2);

    expect(totalPages).toBe(2);
    expect(redirect).not.toHaveBeenCalled();
  });

  it('sends a page past the end to the last page', () => {
    expect(() => resolveForTwoPages(9)).toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_REDIRECT,
    );

    expect(redirect).toHaveBeenCalledWith(pageHref(2));
  });
});
