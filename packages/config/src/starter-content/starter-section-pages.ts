import { sectionPageOrderRank } from '@shinefold/config/content-model/fields';

import {
  BRAND_VARIANT,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  Module_sectionPages,
  Page_landing,
} from '@shinefold/config/content-model/generated/content-types';

import {
  buildContentPage,
  type TPageCopy,
  type TContentPageCopy,
} from './starter-content-page';
import type {
  TStarterDocumentUnion,
  TStarterModule,
  TStarterPage,
} from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import { moduleSlot, moduleHeadingBlock, slug } from './starter-fields';
import { pageFields } from './starter-pages';

type TSectionCopy = TPageCopy & {
  heading: string;
  supportingText: string;
  listHeading: string;
};

export function buildSectionPages({
  locale,
  name,
  ids,
  section,
  position,
  pages,
  hasSectionNavigation = false,
}: {
  locale: TLocaleIsoCode;
  name: string;
  ids: { page: string; list: string; childPrefix: string };
  section: TSectionCopy;
  position: number;
  pages: readonly TContentPageCopy[];
  hasSectionNavigation?: boolean;
}): TStarterDocumentUnion[] {
  return [
    {
      _id: ids.list,
      _type: 'module_sectionPages',
      title: `${name} List`,
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, section.listHeading),
    } satisfies TStarterModule<Module_sectionPages>,
    {
      _id: ids.page,
      _type: 'page_landing',
      orderRank: sectionPageOrderRank(position),
      ...pageFields(locale, STARTER_DOCUMENT_IDS.LANDING_TEMPLATE, section),
      slug: slug(section.slug),
      modules: [moduleSlot(ids.list, 'module_sectionPages')],
      ...(hasSectionNavigation && {
        sectionNavigation: true,
        sectionNavigationTitle: section.title,
        showPreviousNextLinks: true,
      }),
    } satisfies TStarterPage<Page_landing>,
    ...pages.flatMap((page, index) =>
      buildContentPage({
        locale,
        pageId: `${ids.childPrefix}${index + 1}`,
        parentId: ids.page,
        position: index,
        page,
      }),
    ),
  ];
}
