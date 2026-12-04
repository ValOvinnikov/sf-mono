import { SANITY_CONTENT_REVALIDATE_SECONDS } from '@shinefold/config';
import { mockRun } from '@shinefold/service/testing/mock-run-query';
import {
  MOCK_HOME_PAGE_CACHE_TAG,
  MOCK_PAGE_COOKIE_STATEMENT_CACHE_TAG,
  MOCK_PAGE_LANDING_CACHE_TAG,
  MOCK_PAGE_LEGAL_DOCUMENT_CACHE_TAG,
  MOCK_PAGE_LEGAL_INDEX_CACHE_TAG,
  MOCK_PAGE_PRIVACY_DOCUMENT_CACHE_TAG,
  MOCK_PAGE_PRIVACY_INDEX_CACHE_TAG,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import { MOCK_TENANT } from '@shinefold/service/testing/tenant';

import { getPageTitle } from './loader';
import { pageTitleQuery } from './query';

vi.mock('@shinefold/service/sanity/query/query');

const MOCK_PAGE_ID = 'landing-pricing';
const MOCK_PAGE_TITLE = 'Our pricing';

describe(getPageTitle, () => {
  describe('when a page matches', () => {
    beforeEach(() => {
      mockRun.mockResolvedValueOnce({ title: MOCK_PAGE_TITLE });
    });

    it("returns the page's title", async () => {
      expect(await getPageTitle(MOCK_PAGE_ID, MOCK_TENANT)).toBe(
        MOCK_PAGE_TITLE,
      );
    });

    it('reads the id under the tags the webhook purges for every page it can title', async () => {
      await getPageTitle(MOCK_PAGE_ID, MOCK_TENANT);

      expect(mockRun).toHaveBeenCalledExactlyOnceWith(pageTitleQuery, {
        parameters: { id: MOCK_PAGE_ID },
        tenant: MOCK_TENANT,
        next: {
          revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
          tags: [
            MOCK_HOME_PAGE_CACHE_TAG,
            MOCK_PAGE_LANDING_CACHE_TAG,
            MOCK_PAGE_PRIVACY_INDEX_CACHE_TAG,
            MOCK_PAGE_PRIVACY_DOCUMENT_CACHE_TAG,
            MOCK_PAGE_LEGAL_INDEX_CACHE_TAG,
            MOCK_PAGE_LEGAL_DOCUMENT_CACHE_TAG,
            MOCK_PAGE_COOKIE_STATEMENT_CACHE_TAG,
          ],
        },
      });
    });
  });

  it('returns undefined when no page matches', async () => {
    mockRun.mockResolvedValueOnce(null);

    expect(await getPageTitle(MOCK_PAGE_ID, MOCK_TENANT)).toBeUndefined();
  });
});
