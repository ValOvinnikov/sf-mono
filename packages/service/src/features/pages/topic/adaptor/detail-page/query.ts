import type { TPageTopicType, TMaybeNull } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_MODULES_EXPRESSION,
  TEMPLATE_HERO_EXPRESSION,
} from '@shinefold/service/shared/expressions/module/page-modules';
import { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import { topicFragment } from '@shinefold/service/shared/fragments/topic/topic';
import { translationsQuery } from '@shinefold/service/shared/localization/page-translations/translations';
import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';
import type { TPageQueryParams } from '@shinefold/service/shared/types/page/page-query-params';

export const topicPageQuery = q
  .parameters<TPageQueryParams>()
  .star.filterByType('page_topic')
  .filterBy('slug.current == $slug')
  .filterBy('language == $locale')
  .slice(0)
  .project((sub) => ({
    topic: sub.field('topic').deref().project(topicFragment).nullable(true),
    headingBlock: sub
      .field('headingBlock')
      .project(pageHeadingBlockDraftFragment)
      .nullable(true),
    ...moduleContentAlignmentLeftCenterFragment,
    hero: sub.raw<TMaybeNull<TRawModule<TPageTopicType>>>(
      TEMPLATE_HERO_EXPRESSION,
    ),
    modules: sub.raw<TRawModule<TPageTopicType>[]>(PAGE_MODULES_EXPRESSION),
    seo: sub.field('seo').project(seoDraftFragment).nullable(true),
    translations: translationsQuery,
  }))
  .nullable(true);
