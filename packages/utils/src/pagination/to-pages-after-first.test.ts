import { toPagesAfterFirst } from './to-pages-after-first';

describe(toPagesAfterFirst, () => {
  it('lists every page number after the first', () => {
    expect(toPagesAfterFirst(20, 9)).toEqual([2, 3]);
  });

  it.each([
    { scenario: 'fits on one page', total: 9 },
    { scenario: 'is empty', total: 0 },
  ])('lists no pages when the total $scenario', ({ total }) => {
    expect(toPagesAfterFirst(total, 9)).toEqual([]);
  });
});
