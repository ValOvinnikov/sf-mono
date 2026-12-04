import { ACTION_OUTCOME } from '@shinefold/config';

export const invalidOutcome = (): {
  outcome: typeof ACTION_OUTCOME.INVALID;
  fieldErrors: Record<never, never>;
} => ({
  outcome: ACTION_OUTCOME.INVALID,
  fieldErrors: {},
});
