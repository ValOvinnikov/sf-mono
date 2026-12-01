import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  mockTranslationGroup,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  mockLandingPage,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateSettingMatchesDefaultLanguage } from './validate-setting-matches-default-language';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

async function insertTranslatedPair(
  defaultPage: TContentDocument,
  translation: TContentDocument,
) {
  await insertTestPublishedDocuments(tenant().id, [
    defaultPage,
    mockTranslationGroup([defaultPage, translation]),
  ]);
}

describe(validateSettingMatchesDefaultLanguage, () => {
  function check(document: TContentDocument) {
    return validateSettingMatchesDefaultLanguage(
      tenant().id,
      document,
      MOCK_DEFAULT_LANGUAGE,
    );
  }

  it('reports each setting that differs from the default-language page', async () => {
    const defaultPage = mockLandingPage({
      language: MOCK_DEFAULT_LANGUAGE,
      sectionNavigation: true,
      showPreviousNextLinks: false,
    });
    const translation = mockLandingPage({
      language: MOCK_OTHER_LANGUAGE,
      sectionNavigation: false,
      showPreviousNextLinks: false,
    });
    await insertTranslatedPair(defaultPage, translation);

    expect(await check(translation)).toEqual([
      {
        path: ['sectionNavigation'],
        code: CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE,
        params: { language: MOCK_DEFAULT_LANGUAGE },
      },
    ]);
  });

  it('treats an unset setting as its initial value on either page', async () => {
    const defaultPage = mockLandingPage({ language: MOCK_DEFAULT_LANGUAGE });
    const translation = mockLandingPage({
      language: MOCK_OTHER_LANGUAGE,
      sectionNavigation: false,
      showPreviousNextLinks: true,
    });
    await insertTranslatedPair(defaultPage, translation);

    expect(await check(translation)).toEqual([]);
  });

  it('compares against the default-language page’s draft where one exists', async () => {
    const defaultPage = mockLandingPage({
      language: MOCK_DEFAULT_LANGUAGE,
      sectionNavigation: true,
    });
    const translation = mockLandingPage({ language: MOCK_OTHER_LANGUAGE });
    await insertTestContentDocument(db(), tenant().id, {
      published: defaultPage,
      draft: { ...defaultPage, sectionNavigation: false },
    });
    await insertTestPublishedDocuments(tenant().id, [
      mockTranslationGroup([defaultPage, translation]),
    ]);

    expect(await check(translation)).toEqual([]);
  });

  it.each([
    [
      'is in the default language',
      mockLandingPage({
        language: MOCK_DEFAULT_LANGUAGE,
        sectionNavigation: true,
      }),
    ],
    [
      'has no default-language page',
      mockLandingPage({
        language: MOCK_OTHER_LANGUAGE,
        sectionNavigation: true,
      }),
    ],
  ])('passes a page that %s', async (_case, document) => {
    expect(await check(document)).toEqual([]);
  });
});
