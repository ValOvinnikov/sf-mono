import { STARTER_DOCUMENT_IDS, type TStarterSiteType } from '@shinefold/config';
import { SITE_TYPE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { freezeClock } from '@worker/testing/clock/frozen-clock';
import { mockContentDocumentEntry } from '@worker/testing/content-store/fixtures';
import { MOCK_DB_DOWN } from '@worker/testing/outage/fixtures';
import { starterDocumentsFor } from '@worker/testing/starter-content/fixtures';
import {
  mockPostgresTenant,
  MOCK_TENANT_ID,
} from '@worker/testing/tenant/fixtures';
import type { TSeedPostgresContentDeps } from '@worker/utils/step-deps/step-deps';
import type { Mock } from 'vitest';

import { seedPostgresTenantContent } from './seed-postgres-content';

const tenant = mockPostgresTenant();

describe(seedPostgresTenantContent, () => {
  let listDocuments: Mock<TSeedPostgresContentDeps['listDocuments']>;
  let createDocumentIfMissing: Mock<
    TSeedPostgresContentDeps['createDocumentIfMissing']
  >;
  let raiseContentVersion: Mock<
    TSeedPostgresContentDeps['raiseContentVersion']
  >;

  function seed(siteType: TStarterSiteType = SITE_TYPE.BLOG) {
    return seedPostgresTenantContent(tenant, siteType, {
      listDocuments,
      createDocumentIfMissing,
      raiseContentVersion,
    });
  }

  function writtenDocuments(): TContentDocument[] {
    return createDocumentIfMissing.mock.calls.map(([, document]) => document);
  }

  beforeEach(() => {
    freezeClock();
    listDocuments = vi.fn().mockResolvedValue([]);
    createDocumentIfMissing = vi.fn().mockResolvedValue(true);
    raiseContentVersion = vi.fn().mockResolvedValue(1);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each(Object.values(SITE_TYPE))(
    'writes every %s starter document as a published copy',
    async (siteType) => {
      await seed(siteType);

      expect(writtenDocuments()).toEqual(
        expect.arrayContaining(starterDocumentsFor(siteType, tenant)),
      );
      expect(writtenDocuments()).toHaveLength(
        starterDocumentsFor(siteType, tenant).length,
      );
      expect(
        createDocumentIfMissing.mock.calls.every(
          ([tenantId]) => tenantId === MOCK_TENANT_ID,
        ),
      ).toBe(true);
    },
  );

  describe('for a tenant not yet seeded', () => {
    beforeEach(async () => {
      await seed();
    });

    it('writes the site settings document last', () => {
      expect(writtenDocuments().at(-1)?._id).toBe(STARTER_DOCUMENT_IDS.SITE);
    });

    it('checks for site settings across both copies', () => {
      expect(listDocuments).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        CONTENT_COPY.DRAFT,
        'settings_site',
      );
    });

    it('raises the content version once', () => {
      expect(raiseContentVersion).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
      );
    });
  });

  it('writes nothing for a tenant that already has its site settings', async () => {
    const [siteSettings] = starterDocumentsFor(SITE_TYPE.BLOG, tenant).filter(
      ({ _id }) => _id === STARTER_DOCUMENT_IDS.SITE,
    );
    listDocuments.mockResolvedValue(
      siteSettings ? [mockContentDocumentEntry(siteSettings)] : [],
    );

    await seed();

    expect(createDocumentIfMissing).not.toHaveBeenCalled();
    expect(raiseContentVersion).not.toHaveBeenCalled();
  });

  it('leaves the content version when every document was already stored', async () => {
    createDocumentIfMissing.mockResolvedValue(false);

    await seed();

    expect(raiseContentVersion).not.toHaveBeenCalled();
  });

  it('writes no site settings when an earlier document fails', async () => {
    createDocumentIfMissing
      .mockResolvedValueOnce(true)
      .mockRejectedValueOnce(new Error(MOCK_DB_DOWN));

    await expect(seed()).rejects.toThrow(MOCK_DB_DOWN);

    expect(
      writtenDocuments().some(({ _id }) => _id === STARTER_DOCUMENT_IDS.SITE),
    ).toBe(false);
    expect(raiseContentVersion).not.toHaveBeenCalled();
  });
});
