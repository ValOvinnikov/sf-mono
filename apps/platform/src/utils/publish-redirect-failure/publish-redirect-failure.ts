import type {
  TPublishContentResult,
  TPublishRedirectFailure,
} from '@platform/server/content/publish-content-result';
import { isOutcomeServerError } from '@shinefold/config';

export const isPublishRedirectFailure = (
  result: Pick<TPublishContentResult, 'outcome'>,
): result is TPublishRedirectFailure =>
  isOutcomeServerError(result) && 'hasRedirectFailed' in result;
