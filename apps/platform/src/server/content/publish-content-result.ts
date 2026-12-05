import type {
  CONTENT_PUBLISH_REFUSAL,
  TContentPublishRefusal,
} from '@platform/constants/content-publish';
import type { ACTION_OUTCOME, TOutcome } from '@shinefold/config';
import type { TContentProblem } from '@shinefold/config/content-model';
import type { TReasonValues } from '@shinefold/config/types';

import type { TContentRevisionInput } from './admit-content-revision-action';

export type TPublishContentRefusal = Exclude<
  TContentPublishRefusal,
  typeof CONTENT_PUBLISH_REFUSAL.SHARED_CHANGES
>;

export type TPublishInvalid = {
  outcome: typeof ACTION_OUTCOME.INVALID;
  problems: TContentProblem[];
};

export type TPublishCheckFailure = TOutcome<
  typeof ACTION_OUTCOME.SERVER_ERROR
> & { hasCheckFailed: true };

export type TPublishRedirectFailure = TOutcome<
  typeof ACTION_OUTCOME.SERVER_ERROR
> & { hasRedirectFailed: true };

export type TPublishContentResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      revision: number;
      problems: TContentProblem[];
    }
  | TPublishInvalid
  | {
      outcome: typeof ACTION_OUTCOME.REFUSED;
      reason: TPublishContentRefusal;
      values?: TReasonValues;
    }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>
  | TPublishCheckFailure
  | TPublishRedirectFailure;

export type TPublishContent = (
  input: TContentRevisionInput,
) => Promise<TPublishContentResult>;
