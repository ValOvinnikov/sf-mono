import { faker } from '@faker-js/faker';
import { routes, SANITY_CONTENT_REVALIDATE_SECONDS } from '@shinefold/config';
import { LEGAL_PAGE_KIND } from '@shinefold/config/constants';
import { mockRun } from '@shinefold/service/testing/mock-run-query';
import {
  MOCK_PAGE_COOKIE_STATEMENT_CACHE_TAG,
  MOCK_PAGE_LEGAL_DOCUMENT_CACHE_TAG,
  MOCK_PAGE_PRIVACY_DOCUMENT_CACHE_TAG,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import { MOCK_TENANT } from '@shinefold/service/testing/tenant';

import { getSectionDocumentByKind } from './loader';
import { sectionDocumentByKindQuery } from './query';

vi.mock('@shinefold/service/sanity/query/query');

faker.seed(6517);

const MOCK_SLUG = faker.lorem.slug();

describe(getSectionDocumentByKind, () => {
  it.each([
    ['page_privacyDocument', MOCK_SLUG, routes.privacyDocument(MOCK_SLUG)],
    ['page_legalDocument', MOCK_SLUG, routes.legalDocument(MOCK_SLUG)],
    ['page_cookieStatement', null, routes.cookieStatement()],
  ] as const)('links a %s to its path', async (_type, slug, href) => {
    mockRun.mockResolvedValueOnce({ _type, slug });

    const result = await getSectionDocumentByKind(
      LEGAL_PAGE_KIND.TERMS,
      MOCK_TENANT,
    );

    expect(result).toEqual({ href });
  });

  describe('when no page has the kind', () => {
    beforeEach(() => {
      mockRun.mockResolvedValueOnce(null);
    });

    it('resolves undefined', async () => {
      const result = await getSectionDocumentByKind(
        LEGAL_PAGE_KIND.IMPRINT,
        MOCK_TENANT,
      );

      expect(result).toBeUndefined();
    });

    it('queries the kind for the tenant under every tag a kind can resolve to', async () => {
      await getSectionDocumentByKind(
        LEGAL_PAGE_KIND.PRIVACY_POLICY,
        MOCK_TENANT,
      );

      expect(mockRun).toHaveBeenCalledWith(sectionDocumentByKindQuery, {
        parameters: { kind: LEGAL_PAGE_KIND.PRIVACY_POLICY },
        tenant: MOCK_TENANT,
        next: {
          revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
          tags: [
            MOCK_PAGE_PRIVACY_DOCUMENT_CACHE_TAG,
            MOCK_PAGE_LEGAL_DOCUMENT_CACHE_TAG,
            MOCK_PAGE_COOKIE_STATEMENT_CACHE_TAG,
          ],
        },
      });
    });
  });
});
