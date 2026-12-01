import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  mockRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  mockSlug,
  mockPage,
} from '@shinefold/db/testing/content-rules/fixtures';

import { validateSlugUniqueInLanguage } from './validate-slug-unique-in-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const PAGE_TYPE = 'page_post';

const POST_FIELDS = { slug: mockSlug(MOCK_SLUG) };

describe(validateSlugUniqueInLanguage, () => {
  function check(document = mockPage(PAGE_TYPE, { ...POST_FIELDS })) {
    return validateSlugUniqueInLanguage(tenant().id, document);
  }

  describe('beside another document of the type with the same slug and language', () => {
    beforeEach(async () => {
      await insertTestPublishedDocuments(tenant().id, [
        mockPage(PAGE_TYPE, { ...POST_FIELDS }),
      ]);
    });

    it('reports the slug', async () => {
      expect(await check()).toEqual([
        {
          path: ['slug'],
          code: CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE,
          params: { slug: MOCK_SLUG },
        },
      ]);
    });

    it('passes a document with no slug', async () => {
      expect(
        await check(mockPage(PAGE_TYPE, { ...POST_FIELDS, slug: undefined })),
      ).toEqual([]);
    });
  });

  it.each([
    [
      'another slug',
      mockPage(PAGE_TYPE, { ...POST_FIELDS, slug: mockSlug(MOCK_OTHER_SLUG) }),
    ],
    [
      'another language',
      mockPage(PAGE_TYPE, { ...POST_FIELDS, language: MOCK_OTHER_LANGUAGE }),
    ],
    [
      'no language',
      mockPage(PAGE_TYPE, { ...POST_FIELDS, language: undefined }),
    ],
    [
      'another type',
      mockRuleDocument('page_topic', {
        language: MOCK_DEFAULT_LANGUAGE,
        slug: mockSlug(MOCK_SLUG),
      }),
    ],
  ])('passes beside a document with %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
