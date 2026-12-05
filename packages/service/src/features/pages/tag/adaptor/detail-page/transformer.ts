import type { TMaybeUndefined } from '@shinefold/config';
import { toPageTranslations } from '@shinefold/service/shared/localization/page-translations/to-page-translations';
import { requireUnlessDraft } from '@shinefold/service/shared/transformers/draft/require-unless-draft';
import { resolveDraftHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/resolve-draft-heading-block';
import { toHeadingAlignment } from '@shinefold/service/shared/transformers/heading-block/to-heading-alignment';
import {
  toHeroSlot,
  toModule,
} from '@shinefold/service/shared/transformers/module/to-module';
import { resolveDraftSeo } from '@shinefold/service/shared/transformers/seo/resolve-draft-seo';
import type { InferResultType } from 'groqd';

import type { tagPageQuery } from './query';
import type { TTagDetailPageDocument, TTagDetailPageTag } from './types';

export type TRawTagPage = NonNullable<InferResultType<typeof tagPageQuery>>;
type TRawTagDetailPageTag = NonNullable<TRawTagPage['tag']>;

function toTagDetailPageTag(rawTag: TRawTagDetailPageTag): TTagDetailPageTag {
  return {
    id: rawTag._id,
    title: rawTag.title,
    slug: rawTag.slug ?? undefined,
    description: rawTag.description ?? undefined,
  };
}

export function toTagDetailPage(
  rawPage: TRawTagPage,
  isDraft: boolean,
): TMaybeUndefined<TTagDetailPageDocument> {
  const read = { isDraft, documentType: 'page_tag' };
  const rawTag = requireUnlessDraft(rawPage.tag, 'tag', null, read);
  if (!rawTag) return undefined;

  const tag = toTagDetailPageTag(rawTag);
  const headingBlock = resolveDraftHeadingBlock(rawPage.headingBlock, read);

  return {
    tag,
    headingBlock,
    headingAlignment: toHeadingAlignment(rawPage.contentAlignment),
    hero: toHeroSlot(rawPage.hero),
    modules: rawPage.modules.map(toModule),
    seo: resolveDraftSeo(rawPage.seo, headingBlock.heading, read),
    translations: toPageTranslations(rawPage.translations),
  };
}
