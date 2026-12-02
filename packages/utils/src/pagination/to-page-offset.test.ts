import { toPageOffset } from './to-page-offset';

describe(toPageOffset, () => {
  it('skips the rows of every earlier page', () => {
    expect(toPageOffset(3, 20)).toBe(40);
  });

  it('starts a page before the first at the first row', () => {
    expect(toPageOffset(0, 20)).toBe(0);
  });
});
