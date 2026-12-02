import { ACTION_OUTCOME } from '@shinefold/config';
import type { TReasonValues } from '@shinefold/config/types';

export const refusedOutcome = <TReason extends string>(
  reason: TReason,
  values?: TReasonValues,
): {
  outcome: typeof ACTION_OUTCOME.REFUSED;
  reason: TReason;
  values?: TReasonValues;
} => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason,
  ...(values && { values }),
});
