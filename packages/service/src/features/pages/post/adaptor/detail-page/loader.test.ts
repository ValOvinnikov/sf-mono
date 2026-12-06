import { faker } from '@faker-js/faker';
import { SANITY_CONTENT_REVALIDATE_SECONDS } from '@shinefold/config';
import {
  IMAGE_LAYOUT,
  PORTABLE_TEXT_BLOCK_TYPE,
  SANITY_PERSPECTIVE,
} from '@shinefold/config/constants';
import {
  MOCK_SKIM_MODEL,
  MOCK_SKIM_SUMMARY,
} from '@shinefold/service/testing/editorial/fixtures';
import { mockRawAuthor } from '@shinefold/service/testing/entities/author';
import {
  MOCK_TAG_ID,
  MOCK_TAG_SLUG,
  MOCK_TAG_TITLE,
  mockRawTag,
} from '@shinefold/service/testing/entities/fixtures';
import { mockRun } from '@shinefold/service/testing/mock-run-query';
import { MOCK_NEWSLETTER_MODULE_ID } from '@shinefold/service/testing/modules/fixtures';
import {
  MOCK_POST_UPDATED_AT,
  mockRawPostDetail,
} from '@shinefold/service/testing/pages/post-detail/fixtures';
import {
  MOCK_AUTHOR_CACHE_TAG,
  MOCK_LINK_TARGET_CACHE_TAGS,
  MOCK_PAGE_POST_CACHE_TAG,
  MOCK_TAG_CACHE_TAG,
  MOCK_TOPIC_CACHE_TAG,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import {
  MOCK_POST_SLUG,
  mockRawBodyImageBlock,
  mockRawHeadingBlock,
  mockRawSeo,
} from '@shinefold/service/testing/shared/fixtures';
import { mockSanityImageView } from '@shinefold/service/testing/shared/image';
import { mockRawParagraphTextBlock } from '@shinefold/service/testing/shared/paragraph-text-block';
import { MOCK_TENANT, mockTenant } from '@shinefold/service/testing/tenant';

import { getPost } from './loader';
import { postPageQuery } from './query';
import type { TRawPostDetail } from './transformer';

vi.mock('@shinefold/service/sanity/query/query');

faker.seed(6015);

const MOCK_MISSING_SLUG = faker.lorem.slug();
const MOCK_PAGE_POST_ID = faker.string.uuid();
const MOCK_PAGE_POST_TITLE = faker.lorem.words(3);
const MOCK_PAGE_POST_SLUG = faker.lorem.slug();
const MOCK_AUTHOR_DOCUMENT_ID = faker.string.uuid();
const MOCK_AUTHOR_ROLE = faker.person.jobTitle();
const MOCK_RELATED_MODULE_ID = faker.string.uuid();
const MOCK_META_TITLE = faker.lorem.words(4);
const MOCK_META_DESCRIPTION = faker.lorem.sentence();
const MOCK_REF_DATE = '2026-06-01T00:00:00Z';
const MOCK_PUBLISHED_AT = faker.date
  .past({ refDate: MOCK_REF_DATE })
  .toISOString();
const MOCK_GENERATED_AT = faker.date
  .past({ refDate: MOCK_REF_DATE })
  .toISOString();

const MODULE_REFS: TRawPostDetail['modules'] = [
  { _id: MOCK_RELATED_MODULE_ID, _type: 'module_postRelated' },
  { _id: MOCK_NEWSLETTER_MODULE_ID, _type: 'module_newsletter' },
];

async function loadPost(overrides: Partial<TRawPostDetail> = {}) {
  mockRun.mockResolvedValueOnce(mockRawPostDetail(overrides));
  const result = await getPost(MOCK_POST_SLUG, MOCK_TENANT);
  if (!result) throw new Error('expected a post detail');

  return result;
}

describe(getPost, () => {
  it('resolves undefined when no post matches the slug', async () => {
    mockRun.mockResolvedValueOnce(null);

    const result = await getPost(MOCK_MISSING_SLUG, MOCK_TENANT);

    expect(result).toBeUndefined();
  });

  it('maps the raw post into a domain detail object', async () => {
    const { id, title, slug, publishedAt } = await loadPost({
      _id: MOCK_PAGE_POST_ID,
      headingBlock: mockRawHeadingBlock(MOCK_PAGE_POST_TITLE),
      slug: MOCK_PAGE_POST_SLUG,
      publishedAt: MOCK_PUBLISHED_AT,
    });

    expect({ id, title, slug, publishedAt }).toEqual({
      id: MOCK_PAGE_POST_ID,
      title: MOCK_PAGE_POST_TITLE,
      slug: MOCK_PAGE_POST_SLUG,
      publishedAt: MOCK_PUBLISHED_AT,
    });
  });

  it('maps the author onto the post detail', async () => {
    const { author } = await loadPost({
      author: mockRawAuthor({
        _id: MOCK_AUTHOR_DOCUMENT_ID,
        role: MOCK_AUTHOR_ROLE,
      }),
    });

    expect(author).toEqual(
      expect.objectContaining({
        id: MOCK_AUTHOR_DOCUMENT_ID,
        role: MOCK_AUTHOR_ROLE,
      }),
    );
  });

  it('maps a draft with only a title to no author and an empty body', async () => {
    const { author, body } = await loadPost({ author: null, body: null });

    expect({ author, body }).toEqual({ author: undefined, body: [] });
  });

  it('maps a post whose topic document is gone to an undefined topic', async () => {
    const { topic } = await loadPost({ topic: null });

    expect(topic).toBeUndefined();
  });

  it('resolves seo from the authored value', async () => {
    const { seo } = await loadPost({
      seo: mockRawSeo({
        metaTitle: MOCK_META_TITLE,
        metaDescription: MOCK_META_DESCRIPTION,
      }),
    });

    const { title, description } = seo;

    expect({ title, description }).toEqual({
      title: MOCK_META_TITLE,
      description: MOCK_META_DESCRIPTION,
    });
  });

  it('dates a never-published draft by its last edit', async () => {
    const { publishedAt } = await loadPost({ publishedAt: null });

    expect(publishedAt).toBe(MOCK_POST_UPDATED_AT);
  });

  it('titles the seo of a post with no authored seo after the post', async () => {
    const { seo } = await loadPost({
      headingBlock: mockRawHeadingBlock(MOCK_PAGE_POST_TITLE),
      seo: null,
    });

    const { title, description } = seo;

    expect({ title, description }).toEqual({
      title: MOCK_PAGE_POST_TITLE,
      description: undefined,
    });
  });

  it.each([
    [
      'maps tags',
      [mockRawTag()],
      [{ id: MOCK_TAG_ID, title: MOCK_TAG_TITLE, slug: MOCK_TAG_SLUG }],
    ],
    ['maps an absent tags field to an empty array', null, []],
  ])('%s', async (_, tags, expected) => {
    const result = await loadPost({ tags });

    expect(result.tags).toEqual(expected);
  });

  it('maps the page-builder modules to module refs', async () => {
    const result = await loadPost({ modules: MODULE_REFS });

    expect(result.modules).toEqual([
      { id: MOCK_RELATED_MODULE_ID, type: 'module_postRelated' },
      { id: MOCK_NEWSLETTER_MODULE_ID, type: 'module_newsletter' },
    ]);
  });

  it('maps an absent modules field to an empty array', async () => {
    const result = await loadPost({ modules: null });

    expect(result.modules).toEqual([]);
  });

  it('computes the reading time from the word count', async () => {
    const result = await loadPost({ wordCount: 401 });

    expect(result.readingTimeMinutes).toBe(3);
  });

  it('maps a summary with text to Portable Text', async () => {
    const result = await loadPost({
      postTakeaways: {
        summary: MOCK_SKIM_SUMMARY,
        generatedAt: MOCK_GENERATED_AT,
        model: MOCK_SKIM_MODEL,
      },
    });

    expect(result.postTakeaways).toEqual({
      summary: MOCK_SKIM_SUMMARY.map((block) => ({
        ...block,
        markDefs: undefined,
      })),
      generatedAt: MOCK_GENERATED_AT,
      model: MOCK_SKIM_MODEL,
    });
  });

  it.each([
    ['an absent summary', null],
    ['an empty summary', { summary: [], generatedAt: null, model: null }],
    [
      'a summary whose blocks have no text',
      {
        summary: [mockRawParagraphTextBlock({ text: ' ' })],
        generatedAt: null,
        model: null,
      },
    ],
  ])('leaves postTakeaways undefined for %s', async (_, postTakeaways) => {
    const result = await loadPost({
      postTakeaways: postTakeaways as TRawPostDetail['postTakeaways'],
    });

    expect(result.postTakeaways).toBeUndefined();
  });

  it('resolves a bodyImage block in the body to an image view', async () => {
    const block = mockRawBodyImageBlock({ layout: IMAGE_LAYOUT.FLOAT_RIGHT });

    const result = await loadPost({ body: [block] });

    expect(result.body).toEqual([
      {
        _type: PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
        _key: block._key,
        layout: IMAGE_LAYOUT.FLOAT_RIGHT,
        image: mockSanityImageView(),
      },
    ]);
  });

  describe('the query it runs', () => {
    beforeEach(() => {
      mockRun.mockResolvedValueOnce(mockRawPostDetail());
    });

    it('queries the slug for the tenant and scopes its tags to it', async () => {
      await getPost(MOCK_POST_SLUG, MOCK_TENANT);

      expect(mockRun).toHaveBeenCalledWith(postPageQuery, {
        parameters: { slug: MOCK_POST_SLUG, isDraftPreview: false },
        tenant: MOCK_TENANT,
        next: {
          revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
          tags: [
            MOCK_PAGE_POST_CACHE_TAG,
            MOCK_AUTHOR_CACHE_TAG,
            MOCK_TOPIC_CACHE_TAG,
            MOCK_TAG_CACHE_TAG,
            ...MOCK_LINK_TARGET_CACHE_TAGS,
          ],
        },
      });
    });

    it('reads every publish date when the tenant reads drafts', async () => {
      await getPost(
        MOCK_POST_SLUG,
        mockTenant({ perspective: SANITY_PERSPECTIVE.DRAFTS }),
      );

      expect(mockRun).toHaveBeenCalledWith(
        postPageQuery,
        expect.objectContaining({
          parameters: { slug: MOCK_POST_SLUG, isDraftPreview: true },
        }),
      );
    });
  });
});
