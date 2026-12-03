import { q } from '@shinefold/service/sanity/query/query';
import { PAGE_IN_LOCALES_FILTER } from '@shinefold/service/shared/expressions/localization/page-in-locales';
import { PUBLISHED_POST_FILTER } from '@shinefold/service/shared/expressions/post/published-post';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';

export const postParamsQuery = q
  .parameters<TPageQueryPageParams>()
  .star.filterByType('page_post')
  .filterRaw(PAGE_IN_LOCALES_FILTER)
  .filterRaw(PUBLISHED_POST_FILTER)
  .project((sub) => ({
    slug: sub.field('slug.current').notNull(),
    language: sub.field('language').notNull(),
    publishedAt: sub.field('publishedAt').notNull(),
  }));
