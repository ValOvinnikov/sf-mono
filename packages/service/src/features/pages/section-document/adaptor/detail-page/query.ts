import { q } from '@shinefold/service/sanity/query/query';
import { pageHeadingBlockDraftFragment } from '@shinefold/service/shared/fragments/heading-block/page-heading-block';
import { moduleContentAlignmentLeftCenterFragment } from '@shinefold/service/shared/fragments/module/module-content-alignment';
import { portableTextBodyItemFragment } from '@shinefold/service/shared/fragments/portable-text/portable-text-body-item';
import { seoDraftFragment } from '@shinefold/service/shared/fragments/seo/seo';
import { translationsQuery } from '@shinefold/service/shared/localization/page-translations/translations';
import type { TPageQueryParams } from '@shinefold/service/shared/types/page/page-query-params';
import type { TSectionDocumentType } from '@shinefold/service/shared/types/page/section-document-type';

export const sectionDocumentPageQuery = q
  .parameters<TPageQueryParams & { type: TSectionDocumentType }>()
  .star.filterByType('page_privacyDocument', 'page_legalDocument')
  .filterBy('_type == $type')
  .filterBy('slug.current == $slug')
  .filterBy('language == $locale')
  .slice(0)
  .project((sub) => ({
    _id: true,
    _type: true,
    title: sub.field('title').nullable(true),
    slug: sub.field('slug.current').notNull(),
    kind: sub.field('kind').nullable(true),
    headingBlock: sub
      .field('headingBlock')
      .project(pageHeadingBlockDraftFragment)
      .nullable(true),
    ...moduleContentAlignmentLeftCenterFragment,
    body: sub
      .field('content[]')
      .project(portableTextBodyItemFragment)
      .nullable(true),
    seo: sub.field('seo').project(seoDraftFragment).nullable(true),
    translations: translationsQuery,
  }))
  .nullable(true);
