import { q } from '@shinefold/service/sanity/query/query';
import {
  LANDING_PAGE_PATH_EXPRESSION,
  pagePathParser,
} from '@shinefold/service/shared/expressions/landing-page/landing-page-path';
import { PAGE_IN_LOCALES_FILTER } from '@shinefold/service/shared/expressions/localization/page-in-locales';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';

export const landingPageParamsQuery = q
  .parameters<TPageQueryPageParams>()
  .star.filterByType('page_landing')
  .filterRaw(PAGE_IN_LOCALES_FILTER)
  .project((sub) => ({
    slug: sub.raw(LANDING_PAGE_PATH_EXPRESSION, pagePathParser),
    language: sub.field('language').notNull(),
  }));
