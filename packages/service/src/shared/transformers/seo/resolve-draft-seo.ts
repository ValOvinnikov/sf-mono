import type { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import { requireUnlessDraft } from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import type { InferFragmentType } from 'groqd';

import { resolveSeo, type TSeoResolved } from './resolve-seo';

export type TRawDraftSeo = InferFragmentType<typeof seoDraftFragment>;

export function resolveDraftSeo(
  raw: TRawDraftSeo | null,
  draftTitle: string,
  isDraft: boolean,
): TSeoResolved {
  return resolveSeo({
    metaTitle: requireUnlessDraft(
      raw?.metaTitle,
      'seo.metaTitle',
      draftTitle,
      isDraft,
    ),
    metaDescription: raw?.metaDescription ?? null,
    openGraph: raw?.openGraph ?? null,
  });
}
