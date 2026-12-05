import type { TGuidePublishHold } from '@platform/constants/guide';
import type { ACTION_OUTCOME } from '@shinefold/config';
import { z } from 'zod';

import type { TPublishContentResult } from './publish-content-result';
import { revisionsRecordSchema } from './publish-set/publish-set-types';

export const publishGuideInputSchema = z.object({
  revisions: revisionsRecordSchema,
});

export type TPublishGuideInput = z.infer<typeof publishGuideInputSchema>;

export type TUnpublishedGuidePage = {
  id: string;
  hold: TGuidePublishHold;
  count: number;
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
