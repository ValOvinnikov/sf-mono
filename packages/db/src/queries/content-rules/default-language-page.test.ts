import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  mockLandingPage,
  mockTranslationGroup,
} from '@shinefold/db/testing/content-rules/fixtures';

import { getDefaultLanguagePage } from './default-language-page';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const defaultPage = mockLandingPage({ language: MOCK_DEFAULT_LANGUAGE });
const translation = mockLandingPage({ language: MOCK_OTHER_LANGUAGE });

describe(getDefaultLanguagePage, () => {
  it("finds a translation's page in the default language", async () => {
    await insertTestPublishedDocuments(tenant().id, [
      defaultPage,
      translation,
      mockTranslationGroup([defaultPage, translation]),
    ]);

    expect(
      await getDefaultLanguagePage(
        tenant().id,
        translation,
        MOCK_DEFAULT_LANGUAGE,
      ),
    ).toMatchObject({ _id: defaultPage._id });
  });

  it.each([
    ['a page in the default language', defaultPage, true],
    ['a translation with no default-language page', translation, false],
    ['a page with no language', mockLandingPage({ language: undefined }), true],
  ])('finds nothing for %s', async (_, document, isGrouped) => {
    await insertTestPublishedDocuments(tenant().id, [
      defaultPage,
      translation,
      ...(isGrouped ? [mockTranslationGroup([defaultPage, translation])] : []),
    ]);

    expect(
      await getDefaultLanguagePage(
        tenant().id,
        document,
        MOCK_DEFAULT_LANGUAGE,
      ),
    ).toBeUndefined();
  });
});
