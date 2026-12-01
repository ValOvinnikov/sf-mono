import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  toTestSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateSlugUniqueInLanguage } from './validate-slug-unique-in-language';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

const PAGE_TYPE = 'page_post';

function buildPost(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument(PAGE_TYPE, {
    language: MOCK_DEFAULT_LANGUAGE,
    slug: toTestSlug(MOCK_SLUG),
    ...fields,
  });
}

describe(validateSlugUniqueInLanguage, () => {
  function check(document = buildPost({})) {
    return validateSlugUniqueInLanguage(tenant().id, document);
  }

  describe('beside another document of the type with the same slug and language', () => {
    beforeEach(async () => {
      await insertTestPublishedDocuments(tenant().id, [buildPost({})]);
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
      expect(await check(buildPost({ slug: undefined }))).toEqual([]);
    });
  });

  it.each([
    ['another slug', buildPost({ slug: toTestSlug(MOCK_OTHER_SLUG) })],
    ['another language', buildPost({ language: MOCK_OTHER_LANGUAGE })],
    ['no language', buildPost({ language: undefined })],
    [
      'another type',
      buildTestRuleDocument('page_topic', {
        language: MOCK_DEFAULT_LANGUAGE,
        slug: toTestSlug(MOCK_SLUG),
      }),
    ],
  ])('passes beside a document with %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
