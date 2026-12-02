import {
  CONTENT_LOOKUP_RULE,
  LOCALE_ISO_CODES,
  POST_SOURCE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  insertTestPublishedDocuments,
  MOCK_FUTURE_DATE,
  MOCK_DEFAULT_LANGUAGE,
  MOCK_OTHER_LANGUAGE,
  mockPost,
  mockPostSourceModule,
  mockReference,
  mockTranslationGroup,
} from '@shinefold/db/testing/content-rules/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { toDraftId } from '@shinefold/utils/sanity-document-id';

import { validatePinnedPostTranslated } from './validate-pinned-post-translated';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

const MOCK_THIRD_LANGUAGE = LOCALE_ISO_CODES.FR;
const MOCK_LIVE_LANGUAGES = [MOCK_DEFAULT_LANGUAGE, MOCK_OTHER_LANGUAGE];

const post = mockPost();
const translation = mockPost({ language: MOCK_OTHER_LANGUAGE });

function pinning(postId: string): TContentDocument {
  return mockPostSourceModule('module_heroBlog', POST_SOURCE.PINNED, {
    post: mockReference(postId),
  });
}

function missingProblem(languages: readonly TLocaleIsoCode[]) {
  return {
    path: ['post'],
    code: CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED,
    params: { languages },
  };
}

describe(validatePinnedPostTranslated, () => {
  function check(
    document = pinning(post._id),
    liveLanguages: readonly TLocaleIsoCode[] = MOCK_LIVE_LANGUAGES,
  ) {
    return validatePinnedPostTranslated(
      tenant().id,
      document,
      MOCK_DEFAULT_LANGUAGE,
      liveLanguages,
    );
  }

  describe('with a version in every live language', () => {
    beforeEach(async () => {
      await insertTestPublishedDocuments(tenant().id, [
        post,
        translation,
        mockTranslationGroup([post, translation]),
      ]);
    });

    it('passes the post', async () => {
      expect(await check()).toEqual([]);
    });

    it('reads a draft reference as the published post', async () => {
      expect(await check(pinning(toDraftId(post._id)))).toEqual([]);
    });
  });

  it('reports each live language the post has no version in', async () => {
    await insertTestPublishedDocuments(tenant().id, [post]);

    expect(
      await check(pinning(post._id), [
        ...MOCK_LIVE_LANGUAGES,
        MOCK_THIRD_LANGUAGE,
      ]),
    ).toEqual([missingProblem([MOCK_OTHER_LANGUAGE, MOCK_THIRD_LANGUAGE])]);
  });

  it('does not count a version published in the future', async () => {
    const scheduled = mockPost({
      language: MOCK_OTHER_LANGUAGE,
      publishedAt: MOCK_FUTURE_DATE,
    });
    await insertTestPublishedDocuments(tenant().id, [
      post,
      scheduled,
      mockTranslationGroup([post, scheduled]),
    ]);

    expect(await check()).toEqual([missingProblem([MOCK_OTHER_LANGUAGE])]);
  });

  it("does not count another tenant's version", async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestPublishedDocuments(tenant().id, [post]);
    await insertTestPublishedDocuments(otherTenantId, [
      post,
      translation,
      mockTranslationGroup([post, translation]),
    ]);

    expect(await check()).toEqual([missingProblem([MOCK_OTHER_LANGUAGE])]);
  });

  it.each([
    [
      'shows the newest featured post',
      mockPostSourceModule('module_heroBlog', POST_SOURCE.NEWEST_FEATURED, {
        post: mockReference(post._id),
      }),
      MOCK_LIVE_LANGUAGES,
    ],
    [
      'pins no post',
      mockPostSourceModule('module_heroBlog', POST_SOURCE.PINNED),
      MOCK_LIVE_LANGUAGES,
    ],
    ['runs on a site with no live languages', pinning(post._id), []],
  ])('passes a hero that %s', async (_case, document, liveLanguages) => {
    expect(await check(document, liveLanguages)).toEqual([]);
  });
});
