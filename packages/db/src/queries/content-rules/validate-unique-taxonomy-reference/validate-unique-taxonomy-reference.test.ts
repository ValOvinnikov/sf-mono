import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_TERM_ID,
  MOCK_TERM_ID,
  toTestReference,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';

import { validateUniqueTaxonomyReference } from './validate-unique-taxonomy-reference';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

function buildTagPage(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument('page_tag', {
    language: MOCK_DEFAULT_LANGUAGE,
    tag: toTestReference(MOCK_TERM_ID),
    ...fields,
  });
}

describe(validateUniqueTaxonomyReference, () => {
  function check(document = buildTagPage({})) {
    return validateUniqueTaxonomyReference(tenant().id, document);
  }

  describe('beside another page for the same term in the same language', () => {
    beforeEach(async () => {
      await insertTestPublishedDocuments(tenant().id, [buildTagPage({})]);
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
          buildTestRuleDocument('page_post', {
            tag: toTestReference(MOCK_TERM_ID),
          }),
        ),
      ).toEqual([]);
    });
  });

  it.each([
    [
      'another term',
      buildTagPage({ tag: toTestReference(MOCK_OTHER_TERM_ID) }),
    ],
    ['another language', buildTagPage({ language: MOCK_OTHER_LANGUAGE })],
  ])('passes beside a page for %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
