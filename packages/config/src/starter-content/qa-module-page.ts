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
import type { TStarterTemplate } from './starter-document-shape';
import { moduleSlot, reference, slug } from './starter-fields';
import { pageFields, starterTemplate } from './starter-pages';

export function buildModulePage(
  locale: TLocaleIsoCode,
  { key, title, hero, module }: TQaModulePage,
  section?: { parentId: string; position: number },
): TQaDocumentUnion[] {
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
      _id: `${QA_DOCUMENT_IDS.MODULE_PAGE_PREFIX}${key}`,
      _type: 'page_landing',
      ...(section && { orderRank: sectionPageOrderRank(section.position) }),
      ...pageFields(locale, templateId, {
        title,
        heading: title,
        supportingText: `The ${title} module, on its own page.`,
        metaTitle: qaMetaTitle(title),
        metaDescription: `QA fixture page for the ${title} module.`,
      }),
      ...(section && { parent: reference(section.parentId) }),
      slug: slug(key),
    } satisfies TStarterPage<Page_landing>,
  ];
}
