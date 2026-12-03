import { q } from '@shinefold/service/sanity/query/query';
import {
  PAGE_MODULE_REFS_EXPRESSION,
  type TPageModuleRef,
} from '@shinefold/service/shared/expressions/module/page-modules';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';
import { publishedPostsInLocale } from '@shinefold/service/shared/localization/published-posts-in-locale/published-posts-in-locale';

export const indexPageParamsQuery = q
  .parameters<TLocaleQueryParams>()
  .star.filterByType('page_postIndex')
  // groqd's typed filterBy has no coalesce, and a page with no language is the default language's
  .filterRaw('coalesce(language, $defaultLocale) == $locale')
  .slice(0)
  .project((page) => ({
    blogPosts: q.project((sub) => ({
      total: sub
        .count(publishedPostsInLocale(q.parameters<TLocaleQueryParams>().star))
        .notNull(true),
    })),
    moduleRefs: page.raw<TPageModuleRef[]>(PAGE_MODULE_REFS_EXPRESSION),
  }))
  .notNull();
