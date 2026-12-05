import { sectionPageOrderRank } from '@shinefold/config/content-model/fields';
import { isDefined } from 'remeda';

import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  Page_landing,
  Template_landing,
} from '@shinefold/config/content-model/generated/content-types';

import { buildQaAuthoredModules } from './qa-authored-modules';
import { buildQaBorrowedModules } from './qa-borrowed-modules';
import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import {
  QA_GROWTH_MODULE_PAGE,
  QA_MODULE_PAGES,
  type TQaModulePage,
} from './qa-module-page-list';
import { QA_POST_IDS } from './qa-posts';
import type { TStarterPage } from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import type { TStarterTemplate } from './starter-document-shape';
import { moduleSlot, reference, slug } from './starter-fields';
import { pageFields, starterTemplate } from './starter-pages';
import { buildSectionPages } from './starter-section-pages';

const MODULES_SECTION_TITLE = 'Modules';
export const MODULES_SECTION_SLUG = 'modules';

type TQaModuleInput = Omit<
  Parameters<typeof buildQaBorrowedModules>[0],
  'rootIds'
>;

const rootIds = (pages: readonly TQaModulePage[]): string[] =>
  pages.flatMap(({ hero, module }) => [hero, module?.id].filter(isDefined));

function buildHeroTemplate(key: string, title: string, hero: string) {
  return {
    ...starterTemplate(
      `${QA_DOCUMENT_IDS.MODULE_TEMPLATE_PREFIX}${key}`,
      'template_landing',
      `QA ${title} Template`,
    ),
    hero: reference(hero),
  } satisfies TStarterTemplate<Template_landing>;
}

function buildModulePage(
  locale: TLocaleIsoCode,
  { key, title, hero, module }: TQaModulePage,
  section?: { parentId: string; position: number },
): TQaDocumentUnion[] {
  const heroTemplate = hero && buildHeroTemplate(key, title, hero);

  return [
    ...(heroTemplate ? [heroTemplate] : []),
    {
      _id: `${QA_DOCUMENT_IDS.MODULE_PAGE_PREFIX}${key}`,
      _type: 'page_landing',
      ...(section && { orderRank: sectionPageOrderRank(section.position) }),
      ...pageFields(
        locale,
        heroTemplate ? heroTemplate._id : STARTER_DOCUMENT_IDS.LANDING_TEMPLATE,
        {
          title,
          heading: title,
          supportingText: `The ${title} module, on its own page.`,
          metaTitle: qaMetaTitle(title),
          metaDescription: `QA fixture page for the ${title} module.`,
        },
      ),
      ...(section && { parent: reference(section.parentId) }),
      slug: slug(key),
      ...(module && { modules: [moduleSlot(module.id, module.type)] }),
    } satisfies TStarterPage<Page_landing>,
  ];
}

function buildQaModulePages(locale: TLocaleIsoCode): TQaDocumentUnion[] {
  return [
    ...buildSectionPages({
      locale,
      name: `QA ${MODULES_SECTION_TITLE}`,
      ids: {
        page: QA_DOCUMENT_IDS.MODULES_PAGE,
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
