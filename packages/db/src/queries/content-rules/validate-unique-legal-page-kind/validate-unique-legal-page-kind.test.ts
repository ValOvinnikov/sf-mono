import {
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateUniqueLegalPageKind } from './validate-unique-legal-page-kind';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentRuleTestDb();

const PAGE_TYPE = 'page_legalDocument';

function buildLegalPage(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument(PAGE_TYPE, {
    language: MOCK_DEFAULT_LANGUAGE,
    kind: LEGAL_PAGE_KIND.TERMS,
    ...fields,
  });
}

describe(validateUniqueLegalPageKind, () => {
  function check(document = buildLegalPage({})) {
    return validateUniqueLegalPageKind(
      tenant().id,
      document,
      MOCK_DEFAULT_LANGUAGE,
    );
  }
  const kindProblem = {
    path: ['kind'],
    code: CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND,
    params: { kind: LEGAL_PAGE_KIND.TERMS, language: MOCK_DEFAULT_LANGUAGE },
  };

  it('reports a published page of the same kind in the same language', async () => {
    const other = buildLegalPage({});
    await insertTestContentDocument(db(), tenant().id, {
      published: other,
      draft: { ...other, language: MOCK_OTHER_LANGUAGE },
    });

    expect(await check()).toEqual([kindProblem]);
  });

  it('counts a page with no language as the default language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      buildLegalPage({ language: undefined }),
    ]);

    expect(await check()).toEqual([kindProblem]);
  });

  it('passes beside an unpublished page of the same kind', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildLegalPage({}),
    });

    expect(await check()).toEqual([]);
  });

  it('passes beside a published page of the same kind in another language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      buildLegalPage({ language: MOCK_OTHER_LANGUAGE }),
    ]);

    expect(await check()).toEqual([]);
  });

  it('lets pages of the Other kind share it', async () => {
    const other = buildLegalPage({ kind: LEGAL_PAGE_KIND.OTHER });
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(
      await check(buildLegalPage({ kind: LEGAL_PAGE_KIND.OTHER })),
    ).toEqual([]);
  });
});
