import {
  BRAND_VARIANT,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { Module_postRelated } from '@shinefold/config/content-model/generated/content-types';

import type { TQaDocumentUnion } from './qa-document';
import { QA_DOCUMENT_IDS } from './qa-document-ids';
import { qaMetaTitle } from './qa-meta-title';
import type { TStarterModule, TStarterPost } from './starter-document';
import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import {
  moduleHeadingBlock,
  moduleSlot,
  pageHeadingBlock,
  reference,
  seo,
  slug,
} from './starter-fields';
import { paragraphs } from './starter-portable-text';

const RELATED_POSTS_LIMIT = 3;

const QA_POSTS = [
  { key: 'first', hasRelatedReading: false },
  { key: 'second', hasRelatedReading: true },
] as const;

export const QA_POST_IDS = QA_POSTS.map(
  ({ key }) => `${QA_DOCUMENT_IDS.POST_PREFIX}${key}`,
);

export const QA_POST_SLUGS = QA_POSTS.map(({ key }) => `qa-${key}-post`);

function buildPost(
  locale: TLocaleIsoCode,
  publishedAt: string,
  index: number,
): TStarterPost {
  const { key, hasRelatedReading } = QA_POSTS[index]!;
  const title = `The ${key} fixture post`;
  const summary = `The ${key} post every QA test reads.`;

  return {
    _id: QA_POST_IDS[index]!,
    _type: 'page_post',
    language: locale,
    title,
    slug: slug(QA_POST_SLUGS[index]!),
    headingBlock: pageHeadingBlock(title, summary),
    content: paragraphs([summary]),
    template: reference(STARTER_DOCUMENT_IDS.POST_TEMPLATE),
    featured: true,
    author: reference(STARTER_DOCUMENT_IDS.BLOG_AUTHOR),
    topic: reference(STARTER_DOCUMENT_IDS.BLOG_TOPIC),
    ...(hasRelatedReading && {
      modules: [moduleSlot(QA_DOCUMENT_IDS.POST_RELATED, 'module_postRelated')],
    }),
    publishedAt,
    sendToSubscribers: false,
    seo: seo(qaMetaTitle(title), summary),
  };
}

export function buildQaPosts(
  locale: TLocaleIsoCode,
  publishedAt: string,
): TQaDocumentUnion[] {
  return [
    {
      _id: QA_DOCUMENT_IDS.POST_RELATED,
      _type: 'module_postRelated',
      title: 'QA Related Reading',
      brandVariant: BRAND_VARIANT.PRIMARY,
      headingBlock: moduleHeadingBlock(locale, 'Related reading'),
      limit: RELATED_POSTS_LIMIT,
    } satisfies TStarterModule<Module_postRelated>,
    ...QA_POSTS.map((_post, index) => buildPost(locale, publishedAt, index)),
  ];
}
