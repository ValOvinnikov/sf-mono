import type { THeadingBlock, TMaybeNull } from '@shinefold/config';
import type { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import {
  requireUnlessDraft,
  type TDraftRead,
} from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import type { InferFragmentType } from 'groqd';

import { toHeadingBlock } from './to-heading-block';

export type TRawDraftHeadingBlock = InferFragmentType<
  typeof pageHeadingBlockDraftFragment
>;

export function resolveDraftHeadingBlock(
  raw: TMaybeNull<TRawDraftHeadingBlock>,
  read: TDraftRead,
): THeadingBlock {
  return toHeadingBlock({
    heading: requireUnlessDraft(raw?.heading, 'headingBlock.heading', '', read),
    supportingText: raw?.supportingText ?? null,
  });
}
