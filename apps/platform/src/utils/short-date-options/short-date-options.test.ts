import {
  DAY_MONTH_SHORT,
  DAY_MONTH_SHORT_UTC,
  DAY_MONTH_YEAR_SHORT,
  DAY_MONTH_YEAR_SHORT_UTC,
} from '@platform/utils/date-format-options/date-format-options';

import { shortDateOptions } from './short-date-options';

const MOCK_NOW = new Date(2026, 11, 4, 12, 0);
const MOCK_THIS_YEAR = new Date(2026, 1, 3, 12, 0);
const MOCK_EARLIER_YEAR = new Date(2025, 1, 3, 12, 0);

describe(shortDateOptions, () => {
  it.each([
    ['day and month this year', MOCK_THIS_YEAR, false, DAY_MONTH_SHORT],
    [
      'the year too for an earlier year',
      MOCK_EARLIER_YEAR,
      false,
      DAY_MONTH_YEAR_SHORT,
    ],
    [
      'day and month in UTC this year',
      MOCK_THIS_YEAR,
      true,
      DAY_MONTH_SHORT_UTC,
    ],
    [
      'the year in UTC for an earlier year',
      MOCK_EARLIER_YEAR,
      true,
      DAY_MONTH_YEAR_SHORT_UTC,
    ],
  ])('asks for %s', (_label, date, isUtc, expected) => {
    expect(shortDateOptions({ date, now: MOCK_NOW, isUtc })).toBe(expected);
  });
});
