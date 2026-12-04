import { isOutcomeInvalid } from '@shinefold/config';

import { invalidOutcome } from './invalid-outcome';

describe(invalidOutcome, () => {
  it('builds an invalid result that the invalid guard reads, with no field errors', () => {
    const result = invalidOutcome();

    expect(isOutcomeInvalid(result)).toBe(true);
    expect(result.fieldErrors).toEqual({});
  });
});
