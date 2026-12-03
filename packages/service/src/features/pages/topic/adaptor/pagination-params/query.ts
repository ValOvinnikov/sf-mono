import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_MODULE_REFS_EXPRESSION,
  type TPageModuleRef,
} from '@shinefold/service/shared/expressions/module/page-modules';
import { PUBLISHED_POST_FILTER } from '@shinefold/service/shared/expressions/post/published-post';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';

export const topicPaginationParamsQuery = q
  .parameters<TPageQueryPageParams>()
  .star.filterByType('page_topic')
  // groqd's typed filterBy has no `in` operator
  .filterRaw('language in $locales')
  .project((sub) => ({
    slug: sub.field('slug.current').notNull(),
    language: sub.field('language').notNull(),
    moduleRefs: sub.raw<TPageModuleRef[]>(PAGE_MODULE_REFS_EXPRESSION),
    postCount: sub
      .count(
        sub.star
          .filterByType('page_post')
          // groqd's typed filterBy rejects a reference's `_ref` path
          .filterRaw('references(^.topic._ref)')
          .filterBy('language == ^.language')
          .filterRaw(PUBLISHED_POST_FILTER),
      )
      .notNull(true),
  }));
