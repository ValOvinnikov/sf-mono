import type { AllSanitySchemaTypes } from '@shinefold/config/content-model/generated/content-types';

import { DOCUMENT_KIND, type TDocumentKind } from './content-model';

export type TPageType = Extract<
  AllSanitySchemaTypes,
  { _type: `page_${string}` }
>['_type'];

type TTranslatedPage = { type: TPageType; kind: TDocumentKind };

export const POST_PAGE_TYPE = 'page_post' satisfies TPageType;

export const PERSON_TYPE = 'person' satisfies Extract<
  AllSanitySchemaTypes,
  { _type: string }
>['_type'];

export const TEMPLATE_TYPE_PREFIX = 'template_';

export const TRANSLATED_PAGES: readonly TTranslatedPage[] = [
  { type: 'page_home', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_landing', kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: POST_PAGE_TYPE, kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: 'page_postIndex', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_topic', kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: 'page_topicIndex', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_tag', kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: 'page_tagIndex', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_privacyIndex', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_privacyDocument', kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: 'page_legalIndex', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
  { type: 'page_legalDocument', kind: DOCUMENT_KIND.MANY_PER_LANGUAGE },
  { type: 'page_cookieStatement', kind: DOCUMENT_KIND.ONE_PER_LANGUAGE },
];

export const TRANSLATED_PAGE_TYPES = TRANSLATED_PAGES.map(({ type }) => type);

export const ONE_PER_LANGUAGE_PAGE_TYPES: readonly string[] =
  TRANSLATED_PAGES.filter(
    ({ kind }) => kind === DOCUMENT_KIND.ONE_PER_LANGUAGE,
  ).map(({ type }) => type);

export const isTranslatedPageType = (type: string): type is TPageType =>
  TRANSLATED_PAGE_TYPES.some((translated) => translated === type);
