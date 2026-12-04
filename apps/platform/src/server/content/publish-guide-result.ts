import type { TGuidePublishHold } from '@platform/constants/guide';
import type { ACTION_OUTCOME } from '@shinefold/config';
import { z } from 'zod';

import type { TPublishContentResult } from './publish-content-result';

export const publishGuideInputSchema = z.object({
  revisions: z.record(z.string(), z.number().int().nonnegative()),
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
