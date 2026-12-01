import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateOnePerLanguage } from './validate-one-per-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

const PAGE_TYPE = 'page_home';

describe(validateOnePerLanguage, () => {
  const document = buildTestRuleDocument(PAGE_TYPE, {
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
      buildTestRuleDocument(PAGE_TYPE, { language: MOCK_DEFAULT_LANGUAGE }),
    ]);

    expect(await check()).toEqual([clashProblem]);
  });

  it('counts a document with no language as the default language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      buildTestRuleDocument(PAGE_TYPE, { language: undefined }),
    ]);

    expect(await check()).toEqual([clashProblem]);
  });

  it.each([
    [
      'in another language',
      buildTestRuleDocument(PAGE_TYPE, { language: MOCK_OTHER_LANGUAGE }),
    ],
    [
      'of another type',
      buildTestRuleDocument('page_cookieStatement', {
        language: MOCK_DEFAULT_LANGUAGE,
      }),
    ],
  ])('passes beside a document %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
