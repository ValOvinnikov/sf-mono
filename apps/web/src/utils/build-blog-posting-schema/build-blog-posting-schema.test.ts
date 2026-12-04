import { faker } from '@faker-js/faker';
import { LOCALE_BCP47_TAGS, LOCALE_ISO_CODES, routes } from '@shinefold/config';
import { type TPostDetail, urlForSanityImage } from '@shinefold/service';
import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import { SHARE_IMAGE_PATH } from '@web/constants/share-image';
import {
  MOCK_POST_DETAIL,
  MOCK_POST_DETAIL_AUTHOR,
} from '@web/testing/pages/blog-post-page/fixtures';
import { MOCK_TENANT_SANITY_CONTEXT } from '@web/testing/shared/tenant/fixtures';

import { buildBlogPostingSchema } from './build-blog-posting-schema';

faker.seed(101);

const MOCK_NL_POST_SLUG = faker.lorem.slug();
const MOCK_BASE_URL = faker.internet.url({ appendSlash: false });
const MOCK_CUSTOM_DOMAIN_URL = faker.internet.url({ appendSlash: false });
const [MOCK_FIRST_TAG_TITLE, MOCK_SECOND_TAG_TITLE] = faker.helpers.uniqueArray(
  faker.lorem.word,
  2,
);

const { EN, NL } = LOCALE_ISO_CODES;
const DEFAULT_LANGUAGE = { locale: EN, defaultLocale: EN };

const { title, excerpt, publishedAt, slug } = MOCK_POST_DETAIL;

const buildInDefaultLanguage = (overrides: Partial<TPostDetail> = {}) =>
  buildBlogPostingSchema(
    { ...MOCK_POST_DETAIL, ...overrides },
    new URL(MOCK_BASE_URL),
    MOCK_TENANT_SANITY_CONTEXT,
    DEFAULT_LANGUAGE,
  );

describe(buildBlogPostingSchema, () => {
  it('maps a post detail to a BlogPosting schema', () => {
    const schema = buildInDefaultLanguage();

    expect(schema).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description: excerpt,
      image: urlForSanityImage(
        MOCK_POST_DETAIL.heroImage!,
        MOCK_TENANT_SANITY_CONTEXT,
      ),
      datePublished: publishedAt,
      dateModified: publishedAt,
      author: { '@type': 'Person', name: MOCK_POST_DETAIL_AUTHOR.name },
      url: `${MOCK_BASE_URL}${routes.post(slug)}`,
      keywords: undefined,
      inLanguage: LOCALE_BCP47_TAGS.EN,
    });
  });

  it.each([
    { field: 'image', overrides: { heroImage: undefined } },
    { field: 'description', overrides: { excerpt: undefined } },
    { field: 'author', overrides: { author: undefined } },
  ] as const)('omits $field when the post has none', ({ field, overrides }) => {
    const schema = buildInDefaultLanguage(overrides);

    expect(schema?.[field]).toBeUndefined();
  });

  it('builds comma-separated keywords from the post tags', () => {
    const schema = buildInDefaultLanguage({
      tags: [
        {
          id: faker.string.uuid(),
          title: MOCK_FIRST_TAG_TITLE!,
          slug: faker.lorem.slug(),
        },
        {
          id: faker.string.uuid(),
          title: MOCK_SECOND_TAG_TITLE!,
          slug: faker.lorem.slug(),
        },
      ],
    });

    expect(schema?.keywords).toBe(
      `${MOCK_FIRST_TAG_TITLE}, ${MOCK_SECOND_TAG_TITLE}`,
    );
  });

  it('returns undefined when there is no base URL', () => {
    const schema = buildBlogPostingSchema(
      MOCK_POST_DETAIL,
      undefined,
      MOCK_TENANT_SANITY_CONTEXT,
      DEFAULT_LANGUAGE,
    );

    expect(schema).toBeUndefined();
  });

  it("points a store tenant's image at its cut-to-size share image on the site", () => {
    const schema = buildBlogPostingSchema(
      MOCK_POST_DETAIL,
      new URL(MOCK_BASE_URL),
      mockStoreTenant(),
      DEFAULT_LANGUAGE,
    );
    const image = new URL(schema!.image!);

    expect(image.origin).toBe(new URL(MOCK_BASE_URL).origin);
    expect(image.pathname).toContain(SHARE_IMAGE_PATH);
  });

  describe('for a post in a non-default language', () => {
    let schema: ReturnType<typeof buildBlogPostingSchema>;

    beforeEach(() => {
      schema = buildBlogPostingSchema(
        { ...MOCK_POST_DETAIL, slug: MOCK_NL_POST_SLUG },
        new URL(MOCK_CUSTOM_DOMAIN_URL),
        MOCK_TENANT_SANITY_CONTEXT,
        { locale: NL, defaultLocale: EN },
      );
    });

    it('prefixes the url with the post language', () => {
      expect(schema?.url).toBe(
        `${MOCK_CUSTOM_DOMAIN_URL}/${LOCALE_BCP47_TAGS.NL}${routes.post(MOCK_NL_POST_SLUG)}`,
      );
    });

    it('sets inLanguage to the post language', () => {
      expect(schema?.inLanguage).toBe(LOCALE_BCP47_TAGS.NL);
    });
  });
});
