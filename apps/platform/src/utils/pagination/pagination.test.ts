import { range } from 'remeda';

import { countPages, parsePage, slicePage, toPageRange } from './pagination';

const MOCK_PAGE_SIZE = 10;
const MOCK_SHORT_PAGE_ROWS = 5;
const MOCK_TOTAL = MOCK_PAGE_SIZE * 2 + MOCK_SHORT_PAGE_ROWS;

describe(parsePage, () => {
  it.each([
    ['3', 3],
    ['1', 1],
  ])('reads %j as page %i', (raw, page) => {
    expect(parsePage(raw)).toBe(page);
  });

  it.each([undefined, '', '0', '-2', '1.5', 'abc', ['1', '2'], '1e400'])(
    'falls back to the first page for %j',
    (raw) => {
      expect(parsePage(raw)).toBe(1);
    },
  );
});

describe(countPages, () => {
  it.each([
    { name: 'keeps one page for no items', total: 0, pages: 1 },
    { name: 'fits a full page on one page', total: MOCK_PAGE_SIZE, pages: 1 },
    {
      name: 'starts the next page past a full one',
      total: MOCK_PAGE_SIZE + 1,
      pages: 2,
    },
  ])('$name', ({ total, pages }) => {
    expect(countPages(total, MOCK_PAGE_SIZE)).toBe(pages);
  });
});

describe(toPageRange, () => {
  it.each([
    {
      name: 'starts the first page at the first item',
      page: 1,
      rowCount: MOCK_PAGE_SIZE,
      from: 1,
      to: MOCK_PAGE_SIZE,
    },
    {
      name: 'starts a middle page after the earlier pages',
      page: 2,
      rowCount: MOCK_PAGE_SIZE,
      from: MOCK_PAGE_SIZE + 1,
      to: MOCK_PAGE_SIZE * 2,
    },
    {
      name: 'ends a short last page at the total',
      page: 3,
      rowCount: MOCK_SHORT_PAGE_ROWS,
      from: MOCK_PAGE_SIZE * 2 + 1,
      to: MOCK_TOTAL,
    },
  ])('$name', ({ page, rowCount, from, to }) => {
    const pageRange = toPageRange({
      page,
      pageSize: MOCK_PAGE_SIZE,
      rowCount,
      total: MOCK_TOTAL,
    });

    expect(pageRange).toEqual({ from, to, count: MOCK_TOTAL });
  });
});

describe(slicePage, () => {
  const rows = range(0, MOCK_TOTAL);

  it('returns the requested page’s rows', () => {
    expect(slicePage(rows, 2, MOCK_PAGE_SIZE)).toEqual({
      rows: rows.slice(MOCK_PAGE_SIZE, MOCK_PAGE_SIZE * 2),
      page: 2,
      totalPages: 3,
    });
  });

  it('falls back to the last page for a page past the end', () => {
    const slice = slicePage(rows, MOCK_TOTAL, MOCK_PAGE_SIZE);

    expect(slice.page).toBe(3);
    expect(slice.rows).toHaveLength(MOCK_SHORT_PAGE_ROWS);
  });
});
