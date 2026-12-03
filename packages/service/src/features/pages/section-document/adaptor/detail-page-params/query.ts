import { q } from '@shinefold/service/sanity/query/query';
import { PAGE_IN_LOCALES_FILTER } from '@shinefold/service/shared/expressions/localization/page-in-locales';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';
import type { TSectionDocumentType } from '@shinefold/service/shared/types/page/section-document-type';

export const sectionDocumentParamsQuery = q
  .parameters<TPageQueryPageParams & { type: TSectionDocumentType }>()
  .star.filterByType('page_privacyDocument', 'page_legalDocument')
  .filterBy('_type == $type')
  .filterRaw(PAGE_IN_LOCALES_FILTER)
  .project((sub) => ({
    slug: sub.field('slug.current').notNull(),
    language: sub.field('language').notNull(),
  }));
