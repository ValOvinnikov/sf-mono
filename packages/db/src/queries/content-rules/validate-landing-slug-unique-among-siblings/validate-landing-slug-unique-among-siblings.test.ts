import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestPublishedDocuments,
  MOCK_OTHER_LANGUAGE,
  MOCK_OTHER_SLUG,
  MOCK_SLUG,
  MOCK_PARENT_ID,
  mockReference,
  mockSlug,
  mockLandingPage,
} from '@shinefold/db/testing/content-rules/fixtures';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validateLandingSlugUniqueAmongSiblings } from './validate-landing-slug-unique-among-siblings';

vi.mock('@shinefold/db/client');

const { tenant } = useContentDocumentTestDb();

const SIBLING_FIELDS = {
  slug: mockSlug(MOCK_SLUG),
  parent: mockReference(MOCK_PARENT_ID),
};

describe(validateLandingSlugUniqueAmongSiblings, () => {
  function check(document = mockLandingPage({ ...SIBLING_FIELDS })) {
    return validateLandingSlugUniqueAmongSiblings(tenant().id, document);
  }
  const siblingProblem = {
    path: ['slug'],
    code: CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS,
    params: { slug: MOCK_SLUG },
  };

  it.each([
    ['', mockLandingPage({ ...SIBLING_FIELDS })],
    [
      ', reading a draft parent reference as its published page',
      mockLandingPage({
        ...SIBLING_FIELDS,
        parent: mockReference(toDraftId(MOCK_PARENT_ID)),
      }),
    ],
  ])(
    'reports a sibling with the same slug in the same language%s',
    async (_case, document) => {
      await insertTestPublishedDocuments(tenant().id, [
        mockLandingPage({ ...SIBLING_FIELDS }),
      ]);

      expect(await check(document)).toEqual([siblingProblem]);
    },
  );

  it('reports two top-level pages with the same slug', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockLandingPage({ ...SIBLING_FIELDS, parent: undefined }),
    ]);

    expect(
      await check(mockLandingPage({ ...SIBLING_FIELDS, parent: undefined })),
    ).toEqual([siblingProblem]);
  });

  it.each([
    [
      'another parent',
      mockLandingPage({ ...SIBLING_FIELDS, parent: undefined }),
    ],
    [
      'another slug',
      mockLandingPage({ ...SIBLING_FIELDS, slug: mockSlug(MOCK_OTHER_SLUG) }),
    ],
    [
      'another language',
      mockLandingPage({ ...SIBLING_FIELDS, language: MOCK_OTHER_LANGUAGE }),
    ],
  ])('passes beside a page with %s', async (_case, other) => {
    await insertTestPublishedDocuments(tenant().id, [other]);

    expect(await check()).toEqual([]);
  });
});
