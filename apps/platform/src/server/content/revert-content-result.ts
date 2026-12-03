import type { TContentRevertRefusal } from '@platform/constants/content-revert';
import type { ACTION_OUTCOME, TOutcome } from '@shinefold/config';
import type { TReasonValues } from '@shinefold/config/types';

export type TRevertContentResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; revision: number }
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: TContentRevertRefusal;
      values?: TReasonValues;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export type TRevertContentInput = { revision: number };

export type TRevertContent = (
  input: TRevertContentInput,
) => Promise<TRevertContentResult>;

export type TDocumentRevertActions = {
  unpublish: TRevertContent;
  discardChanges: TRevertContent;
};
