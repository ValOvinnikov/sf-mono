import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { ACTION_OUTCOME, isOutcomeRefused } from '@shinefold/config';

import { refusedOutcome } from './refused-outcome';

describe(refusedOutcome, () => {
  it('builds a refusal that the refused guard reads with its reason', () => {
    const result = refusedOutcome(UPLOAD_REFUSAL.STORAGE_FULL);

    expect(isOutcomeRefused(result)).toBe(true);
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.STORAGE_FULL,
    });
  });
});
