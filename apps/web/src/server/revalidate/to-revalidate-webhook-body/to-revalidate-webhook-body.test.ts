import { faker } from '@faker-js/faker';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TPublishedCopy } from '@web/server/revalidate/content-change-body/content-change-body';

import { toRevalidateWebhookBody } from './to-revalidate-webhook-body';

faker.seed(8360);

const POST_TYPE = 'page_post';
const REDIRECT_DOCUMENT_TYPE = 'redirect';
const MOCK_ID = faker.string.uuid();
const [MOCK_SLUG, MOCK_PREVIOUS_SLUG] = faker.helpers.uniqueArray(
  () => faker.lorem.slug(),
  2,
) as [string, string];
const [MOCK_SOURCE, MOCK_PREVIOUS_SOURCE] = faker.helpers.uniqueArray(
  () => `/${faker.lorem.slug()}`,
  2,
) as [string, string];

const mockPost = (slug: string): TPublishedCopy => ({
  _id: MOCK_ID,
  _type: POST_TYPE,
  slug: { current: slug },
});

const mockRedirect = (
  overrides: Partial<TPublishedCopy> = {},
): TPublishedCopy => ({
  _id: MOCK_ID,
  _type: REDIRECT_DOCUMENT_TYPE,
  source: MOCK_SOURCE,
  language: LOCALE_ISO_CODES.EN,
  ...overrides,
});

describe(toRevalidateWebhookBody, () => {
  it('reads the new slug from after the write and the old one from before', () => {
    expect(
      toRevalidateWebhookBody({
        before: mockPost(MOCK_PREVIOUS_SLUG),
        after: mockPost(MOCK_SLUG),
      }),
    ).toEqual({
      _type: POST_TYPE,
      _id: MOCK_ID,
      slug: MOCK_SLUG,
      previousSlug: MOCK_PREVIOUS_SLUG,
    });
  });

  it('has no previous slug on a first publish', () => {
    expect(
      toRevalidateWebhookBody({ before: null, after: mockPost(MOCK_SLUG) }),
    ).toEqual({
      _type: POST_TYPE,
      _id: MOCK_ID,
      slug: MOCK_SLUG,
      previousSlug: undefined,
    });
  });

  it('describes an unpublished document by its last published copy', () => {
    expect(
      toRevalidateWebhookBody({ before: mockPost(MOCK_SLUG), after: null }),
    ).toEqual({
      _type: POST_TYPE,
      _id: MOCK_ID,
      slug: MOCK_SLUG,
      previousSlug: MOCK_SLUG,
    });
  });

  it("carries a redirect's current and previous source, language and prefix flag", () => {
    expect(
      toRevalidateWebhookBody({
        before: mockRedirect({
          source: MOCK_PREVIOUS_SOURCE,
          language: LOCALE_ISO_CODES.NL,
          isPrefix: true,
        }),
        after: mockRedirect(),
      }),
    ).toEqual({
      _type: REDIRECT_DOCUMENT_TYPE,
      _id: MOCK_ID,
      slug: undefined,
      previousSlug: undefined,
      source: MOCK_SOURCE,
      previousSource: MOCK_PREVIOUS_SOURCE,
      language: LOCALE_ISO_CODES.EN,
      previousLanguage: LOCALE_ISO_CODES.NL,
      isPrefix: false,
      previousIsPrefix: true,
    });
  });

  it('treats a new redirect as having had no prefix before', () => {
    expect(
      toRevalidateWebhookBody({ before: null, after: mockRedirect() }),
    ).toMatchObject({ previousSource: undefined, previousIsPrefix: false });
  });

  it('describes nothing when neither copy is given', () => {
    expect(
      toRevalidateWebhookBody({ before: null, after: null }),
    ).toBeUndefined();
  });
});
