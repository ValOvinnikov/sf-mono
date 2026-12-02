import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { HOME_PAGE_TYPE } from '@shinefold/db/testing/content-documents/fixtures';
import {
  mockRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateOnePerLanguage } from './validate-one-per-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

describe(validateOnePerLanguage, () => {
  const document = mockRuleDocument(HOME_PAGE_TYPE, {
    language: MOCK_DEFAULT_LANGUAGE,
  });
  const clashProblem = {
    path: [],
    code: CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE,
    params: { language: MOCK_DEFAULT_LANGUAGE },
  };

  function check() {
    return validateOnePerLanguage(tenant().id, document, MOCK_DEFAULT_LANGUAGE);
  }

  it('reports another document of the type in the same language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRuleDocument(HOME_PAGE_TYPE, { language: MOCK_DEFAULT_LANGUAGE }),
    ]);

    expect(await check()).toEqual([clashProblem]);
  });

  it('counts a document with no language as the default language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockRuleDocument(HOME_PAGE_TYPE, { language: undefined }),
    ]);

    expect(await check()).toEqual([clashProblem]);
  });

  it.each([
    [
      'in another language',
      mockRuleDocument(HOME_PAGE_TYPE, { language: MOCK_OTHER_LANGUAGE }),
    ],
    [
      'of another type',
      mockRuleDocument('page_cookieStatement', {
        language: MOCK_DEFAULT_LANGUAGE,
      }),
    ],
  ])('passes beside a document %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
