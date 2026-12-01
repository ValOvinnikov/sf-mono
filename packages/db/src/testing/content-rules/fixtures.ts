import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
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
const MOCK_DATABASE_ERROR = new Error(rulesFaker.lorem.sentence());

export function buildTestRuleDocument(
  type: string,
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({
    _id: rulesFaker.string.uuid(),
    _type: type,
    ...overrides,
  });
}

export function toTestReference(id: string) {
  return { _type: 'reference', _ref: id };
}

export function toTestSlug(current: string) {
  return { _type: 'slug', current };
}

export function buildTestTranslationGroup(
  pages: readonly TContentDocument[],
): TContentDocument {
  return {
    _id: rulesFaker.string.uuid(),
    _type: 'translation.metadata',
    translations: pages.map(({ _id, language }) => ({
      _key: language,
      language,
      value: toTestReference(_id),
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

export function failNextDatabaseCall(): Error {
  vi.mocked(getDb).mockImplementationOnce(() => {
    throw MOCK_DATABASE_ERROR;
  });

  return MOCK_DATABASE_ERROR;
}
