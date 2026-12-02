import { ACTION_OUTCOME } from '@shinefold/config';

export const refusedOutcome = <TReason extends string>(
  reason: TReason,
): { outcome: typeof ACTION_OUTCOME.REFUSED; reason: TReason } => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason,
});
