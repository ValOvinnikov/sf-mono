import type { TPageLandingType } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import { PAGE_MODULES_EXPRESSION } from '@shinefold/service/shared/expressions/module/page-modules';
import { pageHeadingBlockFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleFragment } from '@shinefold/service/shared/fragments/module/module';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { seoFragment } from '@shinefold/service/shared/fragments/seo/seo';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';
import { pageLanguagesQuery } from '@shinefold/service/shared/localization/page-languages/page-languages';
import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';

import type { TSectionIndexType } from './types';

export function sectionIndexPageQuery(type: TSectionIndexType) {
  return q
    .parameters<TLocaleQueryParams>()
    .star.filterByType(type)
    .filterBy('language == $locale')
    .slice(0)
    .project((sub) => ({
      _id: true,
      headingBlock: sub
        .field('headingBlock')
        .project(pageHeadingBlockFragment)
        .notNull(),
      ...moduleContentAlignmentLeftCenterFragment,
      hero: sub
        .field('template')
        .deref()
        .field('hero')
        .deref()
        .project(moduleFragment)
        .as<TRawModule<TPageLandingType>>()
        .nullable(),
      modules: sub.raw<TRawModule<TPageLandingType>[]>(PAGE_MODULES_EXPRESSION),
      seo: sub.field('seo').project(seoFragment).notNull(),
      translations: pageLanguagesQuery(type),
    }))
    .nullable(true);
}
