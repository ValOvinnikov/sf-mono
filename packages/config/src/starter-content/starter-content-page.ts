import { sectionPageOrderRank } from '@shinefold/config/content-model/fields';

import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { Page_landing } from '@shinefold/config/content-model/generated/content-types';

import type { TStarterDocumentUnion, TStarterPage } from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import { moduleSlot, reference, slug } from './starter-fields';
import { buildContentModule } from './starter-modules';
import { pageFields } from './starter-pages';
import { paragraphs } from './starter-portable-text';

export type TPageCopy = {
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
};

export type TContentPageCopy = TPageCopy & {
  summary: string;
  body: readonly string[];
};

export function buildContentPage({
  locale,
  pageId,
  parentId,
  position,
  page,
}: {
  locale: TLocaleIsoCode;
  pageId: string;
  parentId?: string;
  position: number;
  page: TContentPageCopy;
}): TStarterDocumentUnion[] {
  const bodyId = `${pageId}Body`;

  return [
    buildContentModule({
      id: bodyId,
      title: `${page.title} Body`,
      locale,
      body: paragraphs(page.body),
    }),
    {
      _id: pageId,
      _type: 'page_landing',
      orderRank: sectionPageOrderRank(position),
      ...pageFields(locale, STARTER_DOCUMENT_IDS.LANDING_TEMPLATE, {
        ...page,
        heading: page.title,
        supportingText: page.summary,
      }),
      ...(parentId && { parent: reference(parentId) }),
      slug: slug(page.slug),
      modules: [moduleSlot(bodyId, 'module_content')],
    } satisfies TStarterPage<Page_landing>,
  ];
}
