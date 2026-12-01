import { CONTENT_LOOKUP_RULE, POST_SOURCE } from '@shinefold/config/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import { insertTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestPublishedDocuments,
  MOCK_FUTURE_DATE,
  mockPost,
  mockRuleDocument,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { validateNewestFeaturedHasCandidate } from './validate-newest-featured-has-candidate';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const hero = mockRuleDocument('module_heroBlog', {
  postSource: POST_SOURCE.NEWEST_FEATURED,
});

const noCandidateProblem = {
  path: ['postSource'],
  code: CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE,
  params: {},
};

describe(validateNewestFeaturedHasCandidate, () => {
  function check(document = hero) {
    return validateNewestFeaturedHasCandidate(tenant().id, document);
  }

  it('passes beside a published featured post', async () => {
    await insertTestPublishedDocuments(tenant().id, [
      mockPost({ featured: true }),
    ]);

    expect(await check()).toEqual([]);
  });

  it.each([
    ['no post', []],
    ['a post that is not featured', [mockPost({ featured: false })]],
    [
      'a featured post published in the future',
      [mockPost({ featured: true, publishedAt: MOCK_FUTURE_DATE })],
    ],
    [
      'a featured post with no publish date',
      [mockPost({ featured: true, publishedAt: undefined })],
    ],
  ])('reports a hero beside %s', async (_case, posts) => {
    await insertTestPublishedDocuments(tenant().id, posts);

    expect(await check()).toEqual([noCandidateProblem]);
  });

  it('reads the draft of a post where one exists', async () => {
    const post = mockPost({ featured: true });
    await insertTestContentDocument(db(), tenant().id, {
      published: post,
      draft: { ...post, featured: false },
    });

    expect(await check()).toEqual([noCandidateProblem]);
  });

  it("reports a hero beside only another tenant's featured post", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestPublishedDocuments(otherTenantId, [
      mockPost({ featured: true }),
    ]);

    expect(await check()).toEqual([noCandidateProblem]);
  });

  it('passes a module showing pinned posts', async () => {
    expect(
      await check(
        mockRuleDocument('module_postFeatured', {
          postSource: POST_SOURCE.PINNED,
        }),
      ),
    ).toEqual([]);
  });
});
