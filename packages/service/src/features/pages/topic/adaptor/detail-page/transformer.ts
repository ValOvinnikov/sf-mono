import type { TMaybeUndefined } from '@shinefold/config';
import { toPageTranslations } from '@shinefold/service/shared/localization/page-translations/to-page-translations';
import { resolveDraftHeadingBlock } from '@shinefold/service/shared/transformers/heading-block/resolve-draft-heading-block';
import { toHeadingAlignment } from '@shinefold/service/shared/transformers/heading-block/to-heading-alignment';
import {
  toHeroSlot,
  toModule,
} from '@shinefold/service/shared/transformers/module/to-module';
import { resolveDraftSeo } from '@shinefold/service/shared/transformers/seo/resolve-draft-seo';
import { toTopic } from '@shinefold/service/shared/transformers/topic/to-topic';
import type { InferResultType } from 'groqd';

import type { topicPageQuery } from './query';
import type { TTopicDetailPageDocument } from './types';

export type TRawTopicPage = NonNullable<InferResultType<typeof topicPageQuery>>;

export function toTopicDetailPage(
  rawPage: TRawTopicPage,
  isDraft: boolean,
): TMaybeUndefined<TTopicDetailPageDocument> {
  if (!rawPage.topic) return undefined;

  const read = { isDraft, documentType: 'page_topic' };
  const headingBlock = resolveDraftHeadingBlock(rawPage.headingBlock, read);

  return {
    topic: toTopic(rawPage.topic),
    headingBlock,
    headingAlignment: toHeadingAlignment(rawPage.contentAlignment),
    hero: toHeroSlot(rawPage.hero),
    modules: rawPage.modules.map(toModule),
    seo: resolveDraftSeo(rawPage.seo, headingBlock.heading, read),
    translations: toPageTranslations(rawPage.translations),
  };
}
