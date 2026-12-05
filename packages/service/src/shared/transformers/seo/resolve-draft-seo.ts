import type { TMaybeNull } from '@shinefold/config';
import type { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import {
  requireUnlessDraft,
  type TDraftRead,
} from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import type { InferFragmentType } from 'groqd';

import { resolveSeo, type TSeoResolved } from './resolve-seo';

export type TRawDraftSeo = InferFragmentType<typeof seoDraftFragment>;

export function resolveDraftSeo(
  raw: TMaybeNull<TRawDraftSeo>,
  draftTitle: string,
  read: TDraftRead,
): TSeoResolved {
  return resolveSeo({
    metaTitle: requireUnlessDraft(
      raw?.metaTitle,
      'seo.metaTitle',
      draftTitle,
      read,
    ),
    metaDescription: raw?.metaDescription ?? null,
    openGraph: raw?.openGraph ?? null,
  });
}
