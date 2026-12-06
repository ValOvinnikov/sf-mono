import { faker } from '@faker-js/faker';
import {
  AI_ASSIST_FIELD,
  LOCALE_ISO_CODES,
  MEDIA_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { buildTestContentAsset } from '@shinefold/db/testing/content-assets/fixtures';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { buildTestPost } from '@shinefold/db/testing/content-documents/post-fixtures';
import { CLAUDE_IMAGE_MEDIA_TYPE } from '@web/constants/ai-suggestion';
import {
  mockAssetSuggestionRequest,
  mockSuggestionRequest,
} from '@web/testing/server/ai-suggestion/fixtures';
import { mockPortableTextBlock } from '@web/testing/shared/portable-text/fixtures';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';

import { readSuggestionSource } from './read-suggestion-source';

const {
  getContentDocumentMock,
  listContentDocumentsMock,
  listContentAssetsByIdsMock,
} = vi.hoisted(() => ({
  getContentDocumentMock: vi.fn(),
  listContentDocumentsMock: vi.fn(),
  listContentAssetsByIdsMock: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: getContentDocumentMock,
      listContentDocuments: listContentDocumentsMock,
    },
    contentAssets: { listContentAssetsByIds: listContentAssetsByIdsMock },
  },
}));

faker.seed(89053);

const MOCK_ASSET_ID = faker.string.uuid();
const MOCK_AVIF_MEDIA_TYPE = 'image/avif';
const MOCK_IMAGE_KEY = faker.string.alphanumeric(8);
const MOCK_TITLE = faker.lorem.sentence();
const MOCK_INTRODUCTION = faker.lorem.sentence();
const [MOCK_BEFORE, MOCK_AFTER, MOCK_FAR] = [
  faker.lorem.sentence(),
  faker.lorem.sentence(),
  faker.lorem.sentence(),
];
const MOCK_ASSET = buildTestContentAsset({
  id: MOCK_ASSET_ID,
  mediaType: CLAUDE_IMAGE_MEDIA_TYPE.WEBP,
});
const MOCK_IMAGE = {
  _type: PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
  _key: MOCK_IMAGE_KEY,
  asset: { _type: 'reference', _ref: MOCK_ASSET_ID },
};
const MOCK_POST = buildTestPost({
  title: MOCK_TITLE,
  headingBlock: {
    _type: 'pageHeadingBlock',
    supportingText: MOCK_INTRODUCTION,
  },
  heroImage: MOCK_IMAGE,
  content: [
    mockPortableTextBlock(MOCK_FAR),
    mockPortableTextBlock(MOCK_BEFORE),
    MOCK_IMAGE,
    mockPortableTextBlock(MOCK_AFTER),
  ],
});
const MOCK_TERM_ID = faker.string.uuid();
const MOCK_TERM_TITLE = faker.lorem.word();
const MOCK_TERMS = [
  {
    document: {
      _id: MOCK_TERM_ID,
      title: [{ language: LOCALE_ISO_CODES.NL, value: MOCK_TERM_TITLE }],
    },
  },
  {
    document: {
      _id: faker.string.uuid(),
      title: [{ language: LOCALE_ISO_CODES.EN, value: faker.lorem.word() }],
    },
  },
];

describe(readSuggestionSource, () => {
  beforeEach(() => {
    getContentDocumentMock.mockResolvedValue({ document: MOCK_POST });
    listContentDocumentsMock.mockResolvedValue(MOCK_TERMS);
    listContentAssetsByIdsMock.mockResolvedValue([MOCK_ASSET]);
  });

  it("reads the post's latest copy and reads no terms or image it was not asked for", async () => {
    const source = await readSuggestionSource(mockSuggestionRequest());

    expect(source).toMatchObject({ title: MOCK_TITLE, topics: [], tags: [] });
    expect(source?.bodyText).toContain(MOCK_AFTER);
    expect(getContentDocumentMock).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      expect.any(String),
      CONTENT_COPY.DRAFT,
    );
    expect(listContentDocumentsMock).not.toHaveBeenCalled();
    expect(listContentAssetsByIdsMock).not.toHaveBeenCalled();
  });

  it("lists the site's published tags by their title in the post's language", async () => {
    const source = await readSuggestionSource(
      mockSuggestionRequest({ fields: [AI_ASSIST_FIELD.TAGS] }),
    );

    expect(source?.tags).toEqual([
      { id: MOCK_TERM_ID, title: MOCK_TERM_TITLE },
    ]);
    expect(listContentDocumentsMock).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      CONTENT_COPY.PUBLISHED,
      'blog_tag',
    );
  });

  it('reads a body image with the text either side of it', async () => {
    const source = await readSuggestionSource(
      mockSuggestionRequest({
        fields: [AI_ASSIST_FIELD.IMAGE_ALT],
        imageKey: MOCK_IMAGE_KEY,
      }),
    );

    expect(source?.image?.url).toBe(MOCK_ASSET.url);
    expect(source?.image?.surroundingText).toContain(MOCK_BEFORE);
    expect(source?.image?.surroundingText).toContain(MOCK_AFTER);
    expect(source?.image?.surroundingText).not.toContain(MOCK_FAR);
  });

  it("reads the hero image with the post's title and introduction", async () => {
    const source = await readSuggestionSource(
      mockSuggestionRequest({ fields: [AI_ASSIST_FIELD.IMAGE_ALT] }),
    );

    expect(source?.image?.surroundingText).toContain(MOCK_TITLE);
    expect(source?.image?.surroundingText).toContain(MOCK_INTRODUCTION);
  });

  it.each([
    { case: 'an SVG', asset: { ...MOCK_ASSET, mediaType: MEDIA_TYPE.SVG } },
    {
      case: 'in a format Claude cannot read',
      asset: { ...MOCK_ASSET, mediaType: MOCK_AVIF_MEDIA_TYPE },
    },
    {
      case: 'served from a relative path',
      asset: { ...MOCK_ASSET, url: `/${faker.system.fileName()}` },
    },
  ])('leaves out an image that is $case', async ({ asset }) => {
    listContentAssetsByIdsMock.mockResolvedValue([asset]);

    const source = await readSuggestionSource(
      mockSuggestionRequest({ fields: [AI_ASSIST_FIELD.IMAGE_ALT] }),
    );

    expect(source?.image).toBeUndefined();
  });

  it('reads nothing for a document that is not a post', async () => {
    getContentDocumentMock.mockResolvedValue({
      document: buildTestContentDocument(),
    });

    await expect(
      readSuggestionSource(mockSuggestionRequest()),
    ).resolves.toBeUndefined();
  });

  it("reads an asset of the tenant with no post, by the tenant's own id", async () => {
    const source = await readSuggestionSource(
      mockAssetSuggestionRequest({ assetId: MOCK_ASSET_ID }),
    );

    expect(source?.image?.url).toBe(MOCK_ASSET.url);
    expect(listContentAssetsByIdsMock).toHaveBeenCalledWith(MOCK_TENANT_ID, [
      MOCK_ASSET_ID,
    ]);
    expect(getContentDocumentMock).not.toHaveBeenCalled();
  });

  it('reads nothing for an asset the tenant does not have', async () => {
    listContentAssetsByIdsMock.mockResolvedValue([]);

    await expect(
      readSuggestionSource(mockAssetSuggestionRequest()),
    ).resolves.toBeUndefined();
  });

  it('keeps an asset Claude cannot read, with no image to send', async () => {
    listContentAssetsByIdsMock.mockResolvedValue([
      { ...MOCK_ASSET, mediaType: MEDIA_TYPE.SVG },
    ]);

    const source = await readSuggestionSource(mockAssetSuggestionRequest());

    expect(source).toBeDefined();
    expect(source?.image).toBeUndefined();
  });
});
