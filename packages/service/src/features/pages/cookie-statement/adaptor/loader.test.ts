import { faker } from '@faker-js/faker';
import {
  CONTENT_ALIGNMENT,
  SANITY_CONTENT_REVALIDATE_SECONDS,
} from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { mockRun } from '@shinefold/service/testing/mock-run-query';
import { mockRawCookieStatementPage } from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_LINK_TARGET_CACHE_TAGS,
  MOCK_TOPIC_CACHE_TAG,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import {
  mockRawHeadingBlock,
  mockRawSeo,
} from '@shinefold/service/testing/shared/fixtures';
import { MOCK_TENANT } from '@shinefold/service/testing/tenant';

import { getCookieStatementPage } from './loader';
import { cookieStatementPageQuery } from './query';

vi.mock('@shinefold/service/sanity/query/query');

faker.seed(65140);

const { EN, NL } = LOCALE_ISO_CODES;

const MOCK_ID = faker.string.uuid();
const MOCK_TITLE = faker.lorem.words(2);
const MOCK_META_TITLE = faker.lorem.words(4);
const MOCK_HEADING = faker.lorem.words(3);

describe(getCookieStatementPage, () => {
  describe('when the locale has no cookie statement', () => {
    beforeEach(() => {
      mockRun.mockResolvedValueOnce(null);
    });

    it('resolves undefined', async () => {
      expect(await getCookieStatementPage(MOCK_TENANT)).toBeUndefined();
    });

    it('queries the tenant under every tag its links read', async () => {
      await getCookieStatementPage(MOCK_TENANT);

      expect(mockRun).toHaveBeenCalledWith(cookieStatementPageQuery, {
        tenant: MOCK_TENANT,
        next: {
          revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
          tags: [MOCK_TOPIC_CACHE_TAG, ...MOCK_LINK_TARGET_CACHE_TAGS],
        },
      });
    });
  });

  it('maps the raw page into a cookie statement', async () => {
    mockRun.mockResolvedValueOnce(
      mockRawCookieStatementPage({
        _id: MOCK_ID,
        title: MOCK_TITLE,
        seo: mockRawSeo({ metaTitle: MOCK_META_TITLE }),
        translations: [{ language: EN }, { language: NL }],
      }),
    );

    expect(await getCookieStatementPage(MOCK_TENANT)).toMatchObject({
      id: MOCK_ID,
      title: MOCK_TITLE,
      body: [],
      seo: { title: MOCK_META_TITLE },
      translations: [EN, NL],
    });
  });

  it('maps the heading block and its alignment', async () => {
    mockRun.mockResolvedValueOnce(
      mockRawCookieStatementPage({
        headingBlock: mockRawHeadingBlock(MOCK_HEADING),
        contentAlignment: CONTENT_ALIGNMENT.CENTER,
      }),
    );

    expect(await getCookieStatementPage(MOCK_TENANT)).toMatchObject({
      headingBlock: { heading: MOCK_HEADING },
      headingAlignment: CONTENT_ALIGNMENT.CENTER,
    });
  });

  it('maps a cookie statement with no heading block to a left-aligned page without one', async () => {
    mockRun.mockResolvedValueOnce(mockRawCookieStatementPage());

    const result = await getCookieStatementPage(MOCK_TENANT);

    expect(result?.headingBlock).toBeUndefined();
    expect(result?.headingAlignment).toBe(CONTENT_ALIGNMENT.LEFT);
  });
});
