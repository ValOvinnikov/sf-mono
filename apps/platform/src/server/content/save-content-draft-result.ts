import type { TContentDraftSaveRefusal } from '@platform/constants/content-draft-save';
import type {
  ACTION_OUTCOME,
  TActionResult,
  TOutcome,
} from '@shinefold/config';

type TSaveContentDraftFailure = Exclude<
  TActionResult<
    typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
    never,
    never,
    TContentDraftSaveRefusal
  >,
  TOutcome<typeof ACTION_OUTCOME.SUCCESS>
>;

export type TSaveContentDraftResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      revision: number;
      matchesPublished: boolean;
    }
  | TSaveContentDraftFailure;
