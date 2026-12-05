import type { THeadingBlock, TNullable } from '@shinefold/config';
import { toHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/to-heading-block';
import {
  resolveSeo,
  type TSeoResolved,
} from '@shinefold/service/shared/transformers/seo/resolve-seo';
import { isString } from '@shinefold/utils/primitives';

import type { TRawLandingPage } from './query';

class IncompleteLandingPageError extends Error {
  constructor(field: string) {
    super(`A published page_landing has no ${field}`);
  }
}

function requireUnlessDraft(
  value: TNullable<string>,
  field: string,
  draftFallback: string,
  isDraft: boolean,
): string {
  if (isString(value)) return value;
  if (!isDraft) throw new IncompleteLandingPageError(field);

  return draftFallback;
}

export function resolveHeadingAndSeo(
  { headingBlock, seo }: TRawLandingPage,
  isDraft: boolean,
): { headingBlock: THeadingBlock; seo: TSeoResolved } {
  const heading = requireUnlessDraft(
    headingBlock?.heading,
    'headingBlock.heading',
    '',
    isDraft,
  );

  return {
    headingBlock: toHeadingBlock({
      heading,
      supportingText: headingBlock?.supportingText ?? null,
    }),
    seo: resolveSeo({
      metaTitle: requireUnlessDraft(
        seo?.metaTitle,
        'seo.metaTitle',
        heading,
        isDraft,
      ),
      metaDescription: seo?.metaDescription ?? null,
      openGraph: seo?.openGraph ?? null,
    }),
  };
}
