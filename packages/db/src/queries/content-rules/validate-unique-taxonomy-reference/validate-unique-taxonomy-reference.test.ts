import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  mockRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_TERM_ID,
  MOCK_TERM_ID,
  mockReference,
  mockPage,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateUniqueTaxonomyReference } from './validate-unique-taxonomy-reference';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const TAG_PAGE_FIELDS = { tag: mockReference(MOCK_TERM_ID) };

describe(validateUniqueTaxonomyReference, () => {
  function check(document = mockPage('page_tag', { ...TAG_PAGE_FIELDS })) {
    return validateUniqueTaxonomyReference(tenant().id, document);
  }

  describe('beside another page for the same term in the same language', () => {
    beforeEach(async () => {
      await insertTestPublishedDocuments(tenant().id, [
        mockPage('page_tag', { ...TAG_PAGE_FIELDS }),
      ]);
    });

    it('reports the term', async () => {
      expect(await check()).toEqual([
        {
          path: ['tag'],
          code: CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE,
          params: { language: MOCK_DEFAULT_LANGUAGE },
        },
      ]);
    });

    it('passes a document that is not a taxonomy page', async () => {
      expect(
        await check(
          mockRuleDocument('page_post', {
            tag: mockReference(MOCK_TERM_ID),
          }),
        ),
      ).toEqual([]);
    });
  });

  it.each([
    [
      'another term',
      mockPage('page_tag', {
        ...TAG_PAGE_FIELDS,
        tag: mockReference(MOCK_OTHER_TERM_ID),
      }),
    ],
    [
      'another language',
      mockPage('page_tag', {
        ...TAG_PAGE_FIELDS,
        language: MOCK_OTHER_LANGUAGE,
      }),
    ],
  ])('passes beside a page for %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
