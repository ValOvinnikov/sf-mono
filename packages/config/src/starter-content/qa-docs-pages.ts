import type { TLocaleIsoCode } from '@shinefold/config/constants';

import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import { buildContentPage } from './starter-content-page';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';

const QA_DOCS_DEEP_PAGE_KEYS = ['first', 'second'] as const;

const QA_DOCS_DEEP_PAGE_SLUGS = QA_DOCS_DEEP_PAGE_KEYS.map(
  (key) => `qa-${key}-deep-guide`,
);

function buildDeepGuides(locale: TLocaleIsoCode): TQaDocumentUnion[] {
  return QA_DOCS_DEEP_PAGE_KEYS.flatMap((key, index) => {
    const title = `The ${key} deep guide`;

    return buildContentPage({
      locale,
      pageId: `${QA_DOCUMENT_IDS.DOCS_DEEP_PAGE_PREFIX}${index + 1}`,
      parentId: `${STARTER_DOCUMENT_IDS.DOCS_GUIDE_PREFIX}1`,
      position: index,
      page: {
        title,
        slug: QA_DOCS_DEEP_PAGE_SLUGS[index]!,
        metaTitle: qaMetaTitle(title),
        metaDescription: 'A second-level guide of the QA docs fixture.',
        summary: 'A guide nested under the first guide.',
        body: [`The ${key} page on the second level of the side navigation.`],
      },
    });
  });
}

export function withQaDeepGuides(
  docsDocuments: readonly TQaDocumentUnion[],
  locale: TLocaleIsoCode,
): TQaDocumentUnion[] {
  return [
    ...docsDocuments.map((document) =>
      document._id === STARTER_DOCUMENT_IDS.DOCS_GUIDES &&
      document._type === 'page_landing'
        ? { ...document, showSubPagesInNavigation: true }
        : document,
    ),
    ...buildDeepGuides(locale),
  ];
}
