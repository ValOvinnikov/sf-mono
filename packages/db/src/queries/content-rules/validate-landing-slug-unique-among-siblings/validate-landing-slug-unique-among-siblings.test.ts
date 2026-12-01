import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import {
  buildTestRuleDocument,
  insertTestPublishedDocuments,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  MOCK_PARENT_ID,
  toTestReference,
  toTestSlug,
} from '@shinefold/db/testing/content-rules/fixtures';
import { useContentRuleTestDb } from '@shinefold/db/testing/content-rules/rule-test-setup';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateLandingSlugUniqueAmongSiblings } from './validate-landing-slug-unique-among-siblings';

vi.mock('@shinefold/db/client');

const { tenant } = useContentRuleTestDb();

const PAGE_TYPE = 'page_landing';

function buildLanding(fields: Partial<TContentDocument>) {
  return buildTestRuleDocument(PAGE_TYPE, {
    language: MOCK_DEFAULT_LANGUAGE,
    slug: toTestSlug(MOCK_SLUG),
    parent: toTestReference(MOCK_PARENT_ID),
    ...fields,
  });
}

describe(validateLandingSlugUniqueAmongSiblings, () => {
  function check(document = buildLanding({})) {
    return validateLandingSlugUniqueAmongSiblings(tenant().id, document);
  }
  const siblingProblem = {
    path: ['slug'],
    code: CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
    params: { slug: MOCK_SLUG },
  };

  it.each([
    ['', buildLanding({})],
    [
      ', reading a draft parent reference as its published page',
      buildLanding({ parent: toTestReference(toDraftId(MOCK_PARENT_ID)) }),
    ],
  ])(
    'reports a sibling with the same slug in the same language%s',
    async (_case, document) => {
      await insertTestPublishedDocuments(tenant().id, [buildLanding({})]);

      expect(await check(document)).toEqual([siblingProblem]);
    },
  );

  it('reports two top-level pages with the same slug', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      buildLanding({ parent: undefined }),
    ]);

    expect(await check(buildLanding({ parent: undefined }))).toEqual([
      siblingProblem,
    ]);
  });

  it.each([
    ['another parent', buildLanding({ parent: undefined })],
    ['another slug', buildLanding({ slug: toTestSlug(MOCK_OTHER_SLUG) })],
    ['another language', buildLanding({ language: MOCK_OTHER_LANGUAGE })],
  ])('passes beside a page with %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
