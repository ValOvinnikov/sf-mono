import { sectionPageOrderRank } from '@shinefold/config/content-model/fields';

import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  Page_landing,
  Template_landing,
} from '@shinefold/config/content-model/generated/content-types';

import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import type { TQaModulePage } from './qa-module-page-list';
import type { TStarterPage } from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import type { TStarterTemplate } from './starter-document-shape';
import { moduleSlot, reference, slug } from './starter-fields';
import { pageFields, starterTemplate } from './starter-pages';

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

export function buildModulePage(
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
