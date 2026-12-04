import { latestDate } from './latest-date';

const MOCK_EARLIER = new Date(2026, 0, 1);
const MOCK_LATER = new Date(2026, 5, 1);

describe(latestDate, () => {
  it('picks the latest of the given dates, skipping missing ones', () => {
    expect(latestDate([MOCK_EARLIER, undefined, MOCK_LATER])).toBe(MOCK_LATER);
  });

  it('gives nothing when no date is given', () => {
    expect(latestDate([undefined])).toBeUndefined();
  });
});
