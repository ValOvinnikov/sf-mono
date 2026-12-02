import {
  CONTENT_LOOKUP_RULE,
  LEGAL_PAGE_KIND,
} from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  mockPage,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateUniqueLegalPageKind } from './validate-unique-legal-page-kind';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const PAGE_TYPE = 'page_legalDocument';

const LEGAL_PAGE_FIELDS = { kind: LEGAL_PAGE_KIND.TERMS };

describe(validateUniqueLegalPageKind, () => {
  function check(document = mockPage(PAGE_TYPE, { ...LEGAL_PAGE_FIELDS })) {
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
    const other = mockPage(PAGE_TYPE, { ...LEGAL_PAGE_FIELDS });
    await insertTestContentDocument(db(), tenant().id, {
      published: other,
      draft: { ...other, language: MOCK_OTHER_LANGUAGE },
    });

    expect(await check()).toEqual([kindProblem]);
  });

  it('counts a page with no language as the default language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockPage(PAGE_TYPE, { ...LEGAL_PAGE_FIELDS, language: undefined }),
    ]);

    expect(await check()).toEqual([kindProblem]);
  });

  it('passes beside an unpublished page of the same kind', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: mockPage(PAGE_TYPE, { ...LEGAL_PAGE_FIELDS }),
    });

    expect(await check()).toEqual([]);
  });

  it('passes beside a published page of the same kind in another language', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockPage(PAGE_TYPE, {
        ...LEGAL_PAGE_FIELDS,
        language: MOCK_OTHER_LANGUAGE,
      }),
    ]);

    expect(await check()).toEqual([]);
  });

  it('lets pages of the Other kind share it', async () => {
    const other = mockPage(PAGE_TYPE, {
      ...LEGAL_PAGE_FIELDS,
      kind: LEGAL_PAGE_KIND.OTHER,
    });
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(
      await check(
        mockPage(PAGE_TYPE, {
          ...LEGAL_PAGE_FIELDS,
          kind: LEGAL_PAGE_KIND.OTHER,
        }),
      ),
    ).toEqual([]);
  });
});
