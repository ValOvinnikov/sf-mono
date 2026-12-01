import {
  LOCALE_ISO_CODES,
  POST_PAGE_TYPE,
  type TPostSource,
  type TTaxonomyKind,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { createContentDocumentIfMissing } from '@shinefold/db/queries/content-documents/create-content-document-if-missing';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const rulesFaker = createMockFaker(83751);

export const MOCK_DEFAULT_LANGUAGE = LOCALE_ISO_CODES.EN;
export const MOCK_OTHER_LANGUAGE = LOCALE_ISO_CODES.DE;
export const MOCK_SLUG = rulesFaker.lorem.slug();
export const MOCK_OTHER_SLUG = rulesFaker.lorem.slug();
export const MOCK_TERM_ID = rulesFaker.string.uuid();
export const MOCK_OTHER_TERM_ID = rulesFaker.string.uuid();
export const MOCK_TEMPLATE_ID = rulesFaker.string.uuid();
export const MOCK_OTHER_TEMPLATE_ID = rulesFaker.string.uuid();
export const MOCK_PARENT_ID = rulesFaker.string.uuid();
export const MOCK_SOURCE_PATH = `/${rulesFaker.lorem.slug()}`;
export const MOCK_DESTINATION_PATH = `/${rulesFaker.lorem.slug()}`;
export const MOCK_OTHER_PATH = `/${rulesFaker.lorem.slug()}`;
export const MOCK_FUTURE_DATE = rulesFaker.date.future().toISOString();
export const MOCK_PAST_DATE = new Date(0).toISOString();

export function mockRuleDocument(
  type: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({
    _id: rulesFaker.string.uuid(),
    _type: type,
    ...overrides,
  });
}

export function mockPage(
  type: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return mockRuleDocument(type, {
    language: MOCK_DEFAULT_LANGUAGE,
    ...overrides,
  });
}

export function mockLandingPage(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return mockPage('page_landing', overrides);
}

export function mockRedirect(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return mockPage('redirect', {
    source: MOCK_SOURCE_PATH,
    destination: MOCK_DESTINATION_PATH,
    ...overrides,
  });
}

export function mockPost(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return mockPage(POST_PAGE_TYPE, {
    publishedAt: MOCK_PAST_DATE,
    ...overrides,
  });
}

export function mockPostSourceModule(
  type: string,
  postSource: TPostSource,
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return mockRuleDocument(type, { postSource, ...overrides });
}

export function mockTaxonomyList(kind: TTaxonomyKind): TContentDocument {
  return mockRuleDocument('module_taxonomyList', { taxonomy: kind });
}

export function mockReference(id: string) {
  return { _type: 'reference', _ref: id };
}

export function mockSlug(current: string) {
  return { _type: 'slug', current };
}

export function mockTranslationGroup(
  pages: readonly TContentDocument[],
): TContentDocument {
  return {
    _id: rulesFaker.string.uuid(),
    _type: 'translation.metadata',
    translations: pages.map(({ _id, language }) => ({
      _key: language,
      language,
      value: mockReference(_id),
    })),
  };
}

export async function insertTestPublishedDocuments(
  tenantId: string,
  documents: readonly TContentDocument[],
): Promise<void> {
  await Promise.all(
    documents.map((document) =>
      createContentDocumentIfMissing(tenantId, document),
    ),
  );
}
