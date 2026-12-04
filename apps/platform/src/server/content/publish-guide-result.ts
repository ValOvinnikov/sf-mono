import type { ACTION_OUTCOME } from '@shinefold/config';

import type { TPublishContentResult } from './publish-content-result';

export type TUnpublishedGuidePage = {
  id: string;
  problemCount: number;
};

export type TPublishGuideResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      publishedCount: number;
      unpublished: TUnpublishedGuidePage[];
    }
  | Exclude<
      TPublishContentResult,
      {
        outcome: typeof ACTION_OUTCOME.SUCCESS | typeof ACTION_OUTCOME.INVALID;
      }
    >;
