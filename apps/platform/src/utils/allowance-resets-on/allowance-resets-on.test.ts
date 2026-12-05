import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';

import { allowanceResetsOn } from './allowance-resets-on';

const MOCK_NOW = new Date(Date.UTC(2026, 11, 5, 10));
const MOCK_LABEL = 'formatted';

describe(allowanceResetsOn, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: MOCK_NOW });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats the first day of next month as a UTC day and month', () => {
    const dateTime = vi.fn(() => MOCK_LABEL);

    expect(allowanceResetsOn({ dateTime })).toBe(MOCK_LABEL);
    expect(dateTime).toHaveBeenCalledWith(
      new Date(Date.UTC(2027, 0, 1)),
      DAY_MONTH_LONG_UTC,
    );
  });
});
