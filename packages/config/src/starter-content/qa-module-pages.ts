import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  Page_landing,
  Template_landing,
} from '@shinefold/config/sanity/generated/types';

import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import { QA_MODULE_PAGES, type TQaModulePage } from './qa-module-page-list';
import type { TStarterPage } from './starter-document';
import type { TStarterTemplate } from './starter-document-shape';
import { moduleSlot, reference, slug } from './starter-fields';
import { pageFields, starterTemplate } from './starter-pages';
import { buildSectionPages } from './starter-section-pages';

const MODULES_SECTION_TITLE = 'Modules';
export const MODULES_SECTION_SLUG = 'modules';

function buildModulePage(
  locale: TLocaleIsoCode,
  { key, title, hero, module }: TQaModulePage,
): TQaDocumentUnion[] {
  const pageId = `${QA_DOCUMENT_IDS.MODULE_PAGE_PREFIX}${key}`;
  const templateId = `${QA_DOCUMENT_IDS.MODULE_TEMPLATE_PREFIX}${key}`;

  return [
    {
      ...starterTemplate(
        templateId,
        'template_landing',
        `QA ${title} Template`,
      ),
      ...(hero && { hero: reference(hero) }),
      ...(module && { modules: [moduleSlot(module.id, module.type)] }),
    } satisfies TStarterTemplate<Template_landing>,
    {
      _id: pageId,
      _type: 'page_landing',
      ...pageFields(locale, templateId, {
        title,
        heading: title,
        supportingText: `The ${title} module, on its own page.`,
        metaTitle: qaMetaTitle(title),
        metaDescription: `QA fixture page for the ${title} module.`,
      }),
      parent: reference(QA_DOCUMENT_IDS.MODULES_PAGE),
      slug: slug(key),
    } satisfies TStarterPage<Page_landing>,
  ];
}

export function buildQaModulePages(locale: TLocaleIsoCode): TQaDocumentUnion[] {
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
      pages: [],
      hasSectionNavigation: true,
    }),
    ...QA_MODULE_PAGES.flatMap((page) => buildModulePage(locale, page)),
  ];
}
