import { q } from '@shinefold/service/sanity/query/query';
import { PAGE_IN_LOCALE_FILTER } from '@shinefold/service/shared/expressions/localization/page-in-locale';
import type { TLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';

export const pageTitleQuery = q
  .parameters<TLocaleQueryParams & { id: string }>()
  .star.filterByType(
    'page_home',
    'page_landing',
    'page_privacyIndex',
    'page_privacyDocument',
    'page_legalIndex',
    'page_legalDocument',
    'page_cookieStatement',
  )
  .filterBy('_id == $id')
  .filterRaw(PAGE_IN_LOCALE_FILTER)
  .slice(0)
  .project((sub) => ({
    title: sub.field('title').notNull(),
  }))
  .nullable(true);
