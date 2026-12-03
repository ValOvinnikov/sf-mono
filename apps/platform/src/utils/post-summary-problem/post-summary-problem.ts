import {
  POST_SUMMARY_PROBLEM,
  type TPostSummaryProblem,
} from '@platform/constants/post-summary';
import {
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import type {
  TMaybeUndefined,
  TReasonedFailure,
} from '@shinefold/config/types';
import {
  countBlockWords,
  type TTextBlock,
} from '@shinefold/utils/portable-text';

export const findPostSummaryProblem = (
  summary: readonly TTextBlock[],
): TMaybeUndefined<TReasonedFailure<TPostSummaryProblem>> => {
  if (countBlockWords(summary) > POST_SUMMARY_MAX_WORDS) {
    return {
      reason: POST_SUMMARY_PROBLEM.TOO_MANY_WORDS,
      values: { max: POST_SUMMARY_MAX_WORDS },
    };
  }

  return summary.length > POST_SUMMARY_MAX_BLOCKS
    ? {
        reason: POST_SUMMARY_PROBLEM.TOO_MANY_BLOCKS,
        values: { max: POST_SUMMARY_MAX_BLOCKS },
      }
    : undefined;
};
