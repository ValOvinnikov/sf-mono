import type { TPageLandingType, TMaybeNull } from '@shinefold/config';
import { q } from '@shinefold/service/sanity/query/query';
import {
  LANDING_PAGE_PATH_EXPRESSION,
  pagePathParser,
} from '@shinefold/service/shared/expressions/landing-page/landing-page-path';
import {
  LANDING_PAGE_SECTION_CHAIN_EXPRESSION,
  landingPageSectionChainParser,
} from '@shinefold/service/shared/expressions/landing-page/landing-page-section';
import {
  PAGE_MODULES_EXPRESSION,
  TEMPLATE_HERO_EXPRESSION,
} from '@shinefold/service/shared/expressions/module/page-modules';
import { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import { translationsQuery } from '@shinefold/service/shared/localization/page-translations/translations';
import type { TRawModule } from '@shinefold/service/shared/transformers/module/to-module';
import type { TPageQueryParams } from '@shinefold/service/shared/types/page/page-query-params';
import type { InferResultType } from 'groqd';

export const landingPageQuery = q
  .parameters<TPageQueryParams & { path: string }>()
  .star.filterByType('page_landing')
  .filterBy('slug.current == $slug')
  .filterBy('language == $locale')
  // groqd's typed filterBy cannot type the computed path expression
  .filterRaw(`${LANDING_PAGE_PATH_EXPRESSION} == $path`)
  .slice(0)
  .project((sub) => ({
    _id: true,
    path: sub.raw(LANDING_PAGE_PATH_EXPRESSION, pagePathParser.unwrap()),
    headingBlock: sub
      .field('headingBlock')
      .project(pageHeadingBlockDraftFragment)
      .nullable(true),
    ...moduleContentAlignmentLeftCenterFragment,
    hero: sub.raw<TMaybeNull<TRawModule<TPageLandingType>>>(
      TEMPLATE_HERO_EXPRESSION,
    ),
    modules: sub.raw<TRawModule<TPageLandingType>[]>(PAGE_MODULES_EXPRESSION),
    seo: sub.field('seo').project(seoDraftFragment).nullable(true),
    showSectionNavigation: sub.field('showSectionNavigation').nullable(true),
    sectionChain: sub.raw(
      LANDING_PAGE_SECTION_CHAIN_EXPRESSION,
      landingPageSectionChainParser,
    ),
    translations: translationsQuery,
  }))
  .nullable(true);

export type TRawLandingPage = NonNullable<
  InferResultType<typeof landingPageQuery>
>;
