import { faker } from '@faker-js/faker';
import {
  CONTENT_ALIGNMENT,
  SANITY_CONTENT_REVALIDATE_SECONDS,
} from '@shinefold/config';
import { LEGAL_PAGE_KIND } from '@shinefold/config/constants';
import { mockRun } from '@shinefold/service/testing/mock-run-query';
import { mockRawSectionDocumentDetail } from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_LINK_TARGET_CACHE_TAGS,
  MOCK_TOPIC_CACHE_TAG,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import {
  mockRawHeadingBlock,
  mockRawSeo,
} from '@shinefold/service/testing/shared/fixtures';
import {
  MOCK_DRAFT_TENANT,
  MOCK_TENANT,
} from '@shinefold/service/testing/tenant';

import { getSectionDocument } from './loader';
import { sectionDocumentPageQuery } from './query';

vi.mock('@shinefold/service/sanity/query/query');

faker.seed(6514);

const MOCK_ID = faker.string.uuid();
const MOCK_TITLE = faker.lorem.words(2);
const MOCK_SLUG = faker.lorem.slug();
const MOCK_META_TITLE = faker.lorem.words(4);
const MOCK_HEADING = faker.lorem.words(3);
const MOCK_SUPPORTING_TEXT = faker.lorem.sentence();

function loadDocument(
  overrides: Parameters<typeof mockRawSectionDocumentDetail>[0],
  tenant = MOCK_TENANT,
) {
  mockRun.mockResolvedValueOnce(mockRawSectionDocumentDetail(overrides));

  return getSectionDocument('page_legalDocument', MOCK_SLUG, tenant);
}

describe(getSectionDocument, () => {
  it('titles a draft with no SEO after the document title', async () => {
    const result = await loadDocument(
      { title: MOCK_TITLE, seo: null },
      MOCK_DRAFT_TENANT,
    );

    expect(result?.seo.title).toBe(MOCK_TITLE);
  });

  it('maps a brand-new draft to an empty title and body and no kind', async () => {
    const result = await loadDocument(
      { title: null, kind: null, body: null, seo: null },
      MOCK_DRAFT_TENANT,
    );

    expect(result).toMatchObject({
      title: '',
      kind: undefined,
      body: [],
      seo: { title: '' },
    });
  });

  it.each([
    ['title', { title: null }],
    ['kind', { kind: null }],
    ['body', { body: null }],
    ['SEO', { seo: null }],
    [
      'heading in its heading block',
      { headingBlock: { heading: null, supportingText: MOCK_SUPPORTING_TEXT } },
    ],
  ])('rejects a published document with no %s', async (_, overrides) => {
    await expect(loadDocument(overrides)).rejects.toThrow();
  });

  it('maps a draft heading block with no heading to an empty heading', async () => {
    const result = await loadDocument(
      { headingBlock: { heading: null, supportingText: MOCK_SUPPORTING_TEXT } },
      MOCK_DRAFT_TENANT,
    );

    expect(result?.headingBlock).toEqual({
      heading: '',
      supportingText: MOCK_SUPPORTING_TEXT,
    });
  });

  it('maps the raw page into a document detail', async () => {
    mockRun.mockResolvedValueOnce(
      mockRawSectionDocumentDetail({
        _id: MOCK_ID,
        _type: 'page_legalDocument',
        title: MOCK_TITLE,
        slug: MOCK_SLUG,
        kind: LEGAL_PAGE_KIND.IMPRINT,
        seo: mockRawSeo({ metaTitle: MOCK_META_TITLE }),
      }),
    );

    const result = await getSectionDocument(
      'page_legalDocument',
      MOCK_SLUG,
      MOCK_TENANT,
    );

    expect(result).toMatchObject({
      id: MOCK_ID,
      type: 'page_legalDocument',
      title: MOCK_TITLE,
      slug: MOCK_SLUG,
      kind: LEGAL_PAGE_KIND.IMPRINT,
      body: [],
      seo: { title: MOCK_META_TITLE },
      translations: [],
    });
  });

  it('maps the heading block and its alignment', async () => {
    mockRun.mockResolvedValueOnce(
      mockRawSectionDocumentDetail({
        headingBlock: mockRawHeadingBlock(MOCK_HEADING, {
          supportingText: MOCK_SUPPORTING_TEXT,
        }),
        contentAlignment: CONTENT_ALIGNMENT.CENTER,
      }),
    );

    const result = await getSectionDocument(
      'page_privacyDocument',
      MOCK_SLUG,
      MOCK_TENANT,
    );

    expect(result).toMatchObject({
      headingBlock: {
        heading: MOCK_HEADING,
        supportingText: MOCK_SUPPORTING_TEXT,
      },
      headingAlignment: CONTENT_ALIGNMENT.CENTER,
    });
  });

  it('maps a page with no heading block to a left-aligned page without one', async () => {
    mockRun.mockResolvedValueOnce(mockRawSectionDocumentDetail());

    const result = await getSectionDocument(
      'page_legalDocument',
      MOCK_SLUG,
      MOCK_TENANT,
    );

    expect(result?.headingBlock).toBeUndefined();
    expect(result?.headingAlignment).toBe(CONTENT_ALIGNMENT.LEFT);
  });

  describe('when no page matches', () => {
    beforeEach(() => {
      mockRun.mockResolvedValueOnce(null);
    });

    it('resolves undefined', async () => {
      const result = await getSectionDocument(
        'page_legalDocument',
        MOCK_SLUG,
        MOCK_TENANT,
      );

      expect(result).toBeUndefined();
    });

    it('queries the section and slug for the tenant under every tag its links read', async () => {
      await getSectionDocument('page_privacyDocument', MOCK_SLUG, MOCK_TENANT);

      expect(mockRun).toHaveBeenCalledWith(sectionDocumentPageQuery, {
        parameters: { type: 'page_privacyDocument', slug: MOCK_SLUG },
        tenant: MOCK_TENANT,
        next: {
          revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
          tags: [MOCK_TOPIC_CACHE_TAG, ...MOCK_LINK_TARGET_CACHE_TAGS],
        },
      });
    });
  });
});
