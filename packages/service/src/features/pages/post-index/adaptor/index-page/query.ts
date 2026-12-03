import type { TPagePostIndexType, TMaybeNull } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_MODULES_EXPRESSION,
  TEMPLATE_HERO_EXPRESSION,
} from '@shinefold/service/shared/expressions/module/page-modules';
import { pageHeadingBlockFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { seoFragment } from '@shinefold/service/shared/fragments/seo/seo';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';
import { pageLanguagesQuery } from '@shinefold/service/shared/localization/page-languages/page-languages';
import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';

export const blogPageQuery = q
  .parameters<TLocaleQueryParams>()
  .star.filterByType('page_postIndex')
  // groqd's typed filterBy has no coalesce, and a page with no language is the default language's
  .filterRaw('coalesce(language, $defaultLocale) == $locale')
  .slice(0)
  .project((sub) => ({
    headingBlock: sub
      .field('headingBlock')
      .project(pageHeadingBlockFragment)
      .notNull(),
    ...moduleContentAlignmentLeftCenterFragment,
    hero: sub.raw<TMaybeNull<TRawModule<TPagePostIndexType>>>(
      TEMPLATE_HERO_EXPRESSION,
    ),
    modules: sub.raw<TRawModule<TPagePostIndexType>[]>(PAGE_MODULES_EXPRESSION),
    seo: sub.field('seo').project(seoFragment).notNull(),
    translations: pageLanguagesQuery('page_postIndex'),
  }))
  .nullable(true);
