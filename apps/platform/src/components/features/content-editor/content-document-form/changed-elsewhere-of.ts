import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-result';
import type { TSavePostSummaryResult } from '@platform/server/content/save-post-summary-result';
import { isOutcomeRefused } from '@shinefold/config';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';

export const changedElsewhereOf = (
  result: TMaybeUndefined<TSaveContentDraftResult | TSavePostSummaryResult>,
): TMaybeUndefined<TReasonValues> =>
  result &&
  isOutcomeRefused(result) &&
  result.reason === CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE
    ? (result.values ?? {})
    : undefined;
