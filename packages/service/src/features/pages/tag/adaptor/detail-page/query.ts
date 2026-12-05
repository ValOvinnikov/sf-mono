import type { TPageTagType, TMaybeNull } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_MODULES_EXPRESSION,
  TEMPLATE_HERO_EXPRESSION,
} from '@shinefold/service/shared/expressions/module/page-modules';
import { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import { tagFragment } from '@shinefold/service/shared/fragments/tag/tag';
import { getLocalizedField } from '@shinefold/service/shared/localization/get-localized-field/get-localized-field';
import { translationsQuery } from '@shinefold/service/shared/localization/page-translations/translations';
import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';
import type { TPageQueryParams } from '@shinefold/service/shared/types/page/page-query-params';

export const tagPageQuery = q
  .parameters<TPageQueryParams>()
  .star.filterByType('page_tag')
  .filterBy('slug.current == $slug')
  .filterBy('language == $locale')
  .slice(0)
  .project((sub) => ({
    tag: sub
      .field('tag')
      .deref()
      .project((tagSub) => ({
        ...tagFragment,
        description: getLocalizedField(tagSub, 'description'),
      }))
      .nullable(true),
    headingBlock: sub
      .field('headingBlock')
      .project(pageHeadingBlockDraftFragment)
      .nullable(true),
    ...moduleContentAlignmentLeftCenterFragment,
    hero: sub.raw<TMaybeNull<TRawModule<TPageTagType>>>(
      TEMPLATE_HERO_EXPRESSION,
    ),
    modules: sub.raw<TRawModule<TPageTagType>[]>(PAGE_MODULES_EXPRESSION),
    seo: sub.field('seo').project(seoDraftFragment).nullable(true),
    translations: translationsQuery,
  }))
  .nullable(true);
