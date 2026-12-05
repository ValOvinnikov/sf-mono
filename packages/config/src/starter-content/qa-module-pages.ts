import { isDefined } from 'remeda';

import type { TLocaleIsoCode } from '@shinefold/config/constants';

import { buildQaAuthoredModules } from './qa-authored-modules';
import { buildQaBorrowedModules } from './qa-borrowed-modules';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import { buildModulePage } from './qa-module-page';
import {
  QA_GROWTH_MODULE_PAGE,
  QA_MODULE_PAGES,
  type TQaModulePage,
} from './qa-module-page-list';
import { QA_POST_IDS } from './qa-posts';
import { buildSectionPages } from './starter-section-pages';

const MODULES_SECTION_TITLE = 'Modules';
export const MODULES_SECTION_SLUG = 'modules';
// Follows the Blog About page, the one top-level page the QA blog fixtures seed.
const QA_MODULES_SECTION_POSITION = 1;

type TQaModuleInput = Omit<
  Parameters<typeof buildQaBorrowedModules>[0],
  'rootIds'
>;

const rootIds = (pages: readonly TQaModulePage[]): string[] =>
  pages.flatMap(({ hero, module }) => [hero, module?.id].filter(isDefined));

function buildQaModulePages(locale: TLocaleIsoCode): TQaDocumentUnion[] {
  return [
    ...buildSectionPages({
      locale,
      name: `QA ${MODULES_SECTION_TITLE}`,
      ids: {
        page: QA_DOCUMENT_IDS.MODULES_PAGE,
        template: QA_DOCUMENT_IDS.MODULES_TEMPLATE,
        list: QA_DOCUMENT_IDS.MODULES_LIST,
        childPrefix: QA_DOCUMENT_IDS.MODULE_PAGE_PREFIX,
      },
      section: {
        title: MODULES_SECTION_TITLE,
        slug: MODULES_SECTION_SLUG,
        heading: MODULES_SECTION_TITLE,
        supportingText: 'Every module, each on its own page.',
        listHeading: 'All modules',
        metaTitle: qaMetaTitle(MODULES_SECTION_TITLE),
        metaDescription: 'Every module of the QA fixture.',
      },
      position: QA_MODULES_SECTION_POSITION,
      pages: [],
      hasSectionNavigation: true,
    }),
    ...QA_MODULE_PAGES.flatMap((page, position) =>
      buildModulePage(locale, page, {
        parentId: QA_DOCUMENT_IDS.MODULES_PAGE,
        position,
      }),
    ),
  ];
}

export function buildQaEveryModule(input: TQaModuleInput): TQaDocumentUnion[] {
  const { locale } = input.starter;

  return [
    ...buildQaBorrowedModules({ ...input, rootIds: rootIds(QA_MODULE_PAGES) }),
    ...buildQaAuthoredModules(locale, QA_POST_IDS),
    ...buildQaModulePages(locale),
  ];
}

export function buildQaGrowthModulePage(
  input: TQaModuleInput,
): TQaDocumentUnion[] {
  return [
    ...buildQaBorrowedModules({
      ...input,
      rootIds: rootIds([QA_GROWTH_MODULE_PAGE]),
    }),
    ...buildModulePage(input.starter.locale, QA_GROWTH_MODULE_PAGE),
  ];
}
