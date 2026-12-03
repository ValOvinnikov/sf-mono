import { q } from '@shinefold/service/sanity/query/query';
import { PAGE_IN_LOCALES_FILTER } from '@shinefold/service/shared/expressions/localization/page-in-locales';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';

export const topicParamsQuery = q
  .parameters<TPageQueryPageParams>()
  .star.filterByType('page_topic')
  .filterRaw(PAGE_IN_LOCALES_FILTER)
  .project((sub) => ({
    slug: sub.field('slug.current').notNull(),
    language: sub.field('language').notNull(),
  }));
