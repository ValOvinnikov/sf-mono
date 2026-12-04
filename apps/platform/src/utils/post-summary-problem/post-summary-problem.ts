import { isErrorProblem } from '@platform/utils/content-field-problem/content-field-problem';
import {
  POST_TAKEAWAYS_SUMMARY_FIELD,
  type TContentModelContext,
  type TContentProblem,
  validateContentValue,
} from '@shinefold/config/content-model';
import { postTakeawaysType } from '@shinefold/config/content-model/objects/post-takeaways';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';

export const findPostSummaryProblem = (
  summary: TPostSummary,
  context: TContentModelContext,
): TMaybeUndefined<TContentProblem> =>
  validateContentValue(
    postTakeawaysType.name,
    { [POST_TAKEAWAYS_SUMMARY_FIELD]: summary },
    context,
  ).find(isErrorProblem);
