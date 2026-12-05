import type { THeadingBlock } from '@shinefold/config';
import type { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { requireUnlessDraft } from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import type { InferFragmentType } from 'groqd';

import { toHeadingBlock } from './to-heading-block';

export type TRawDraftHeadingBlock = InferFragmentType<
  typeof pageHeadingBlockDraftFragment
>;

export function resolveDraftHeadingBlock(
  raw: TRawDraftHeadingBlock | null,
  isDraft: boolean,
): THeadingBlock {
  return toHeadingBlock({
    heading: requireUnlessDraft(
      raw?.heading,
      'headingBlock.heading',
      '',
      isDraft,
    ),
    supportingText: raw?.supportingText ?? null,
  });
}
