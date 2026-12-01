import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  buildTestRuleDocument,
  buildTestTranslationGroup,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateSettingMatchesDefaultLanguage } from './validate-setting-matches-default-language';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentRuleTestDb();

function buildLanding(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument('page_landing', fields);
}

async function insertTranslatedPair(
  defaultPage: TContentDocument,
  translation: TContentDocument,
) {
  await insertTestPublishedDocuments(tenant().id, [
    defaultPage,
    buildTestTranslationGroup([defaultPage, translation]),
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
    const defaultPage = buildLanding({
      language: MOCK_DEFAULT_LANGUAGE,
      sectionNavigation: true,
      showPreviousNextLinks: false,
    });
    const translation = buildLanding({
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
    const defaultPage = buildLanding({ language: MOCK_DEFAULT_LANGUAGE });
    const translation = buildLanding({
      language: MOCK_OTHER_LANGUAGE,
      sectionNavigation: false,
      showPreviousNextLinks: true,
    });
    await insertTranslatedPair(defaultPage, translation);

    expect(await check(translation)).toEqual([]);
  });

  it('compares against the default-language page’s draft where one exists', async () => {
    const defaultPage = buildLanding({
      language: MOCK_DEFAULT_LANGUAGE,
      sectionNavigation: true,
    });
    const translation = buildLanding({ language: MOCK_OTHER_LANGUAGE });
    await insertTestContentDocument(db(), tenant().id, {
      published: defaultPage,
      draft: { ...defaultPage, sectionNavigation: false },
    });
    await insertTestPublishedDocuments(tenant().id, [
      buildTestTranslationGroup([defaultPage, translation]),
    ]);

    expect(await check(translation)).toEqual([]);
  });

  it.each([
    [
      'is in the default language',
      buildLanding({
        language: MOCK_DEFAULT_LANGUAGE,
        sectionNavigation: true,
      }),
    ],
    [
      'has no default-language page',
      buildLanding({ language: MOCK_OTHER_LANGUAGE, sectionNavigation: true }),
    ],
  ])('passes a page that %s', async (_case, document) => {
    expect(await check(document)).toEqual([]);
  });
});
