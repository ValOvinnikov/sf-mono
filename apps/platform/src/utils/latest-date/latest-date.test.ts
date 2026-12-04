import { latestDate } from './latest-date';

const EARLIER = new Date(2026, 0, 1);
const LATER = new Date(2026, 5, 1);

describe(latestDate, () => {
  it('picks the latest of the given dates, skipping missing ones', () => {
    expect(latestDate([EARLIER, undefined, LATER])).toBe(LATER);
  });

  it('gives nothing when no date is given', () => {
    expect(latestDate([undefined])).toBeUndefined();
  });
});
