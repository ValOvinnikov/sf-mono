import type { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import type { TContentDocumentRefusal } from '@platform/constants/content-list';
import type {
  ACTION_OUTCOME,
  TActionResult,
  TOutcome,
} from '@shinefold/config';
import type { TContentRule } from '@shinefold/config/constants';
import type { POST_TAKEAWAYS_SUMMARY_FIELD } from '@shinefold/config/content-model';
import type { TPostSummary } from '@shinefold/config/types';

type TSavePostSummaryFailure = Exclude<
  TActionResult<
    typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
    typeof POST_TAKEAWAYS_SUMMARY_FIELD,
    TContentRule,
    | TContentDocumentRefusal
    | typeof CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE
  >,
  TOutcome<typeof ACTION_OUTCOME.SUCCESS>
>;

export type TSavePostSummaryResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; revision: number }
  | TSavePostSummaryFailure;

export type TSavePostSummaryInput = { summary: TPostSummary; revision: number };

export type TSavePostSummary = (
  input: TSavePostSummaryInput,
) => Promise<TSavePostSummaryResult>;
