import { faker } from '@faker-js/faker';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents/content-document-copy';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import { buildTestContentAsset } from '@shinefold/db/testing/content-assets/fixtures';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import type { TStoreDocumentSource } from '@shinefold/service';
import { withMemoizingReactCache } from '@web/testing/shared/react-cache/memoizing-react-cache';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';
import type { Mock } from 'vitest';

import { createStoreDocumentSource } from './store-document-source';
import type * as TModule from './store-document-source';

faker.seed(8358);

const { listContentDocumentsMock, listContentAssetsMock } = vi.hoisted(() => ({
  listContentDocumentsMock: vi.fn(),
  listContentAssetsMock: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocuments: listContentDocumentsMock },
    contentAssets: { listContentAssets: listContentAssetsMock },
  },
}));

vi.mock(
  'next/cache',
  () => import('@web/testing/server/next-cache/json-round-trip-next-cache'),
);

const MOCK_CONTENT_VERSION = faker.number.int({ min: 1, max: 100 });
const MOCK_NEWER_CONTENT_VERSION = MOCK_CONTENT_VERSION + 1;
const MOCK_FOCAL_X = faker.number.float({ min: 0, max: 1 });
const MOCK_FOCAL_Y = faker.number.float({ min: 0, max: 1 });
const MOCK_QUERY_RESULT = { title: faker.lorem.sentence() };

const MOCK_DOCUMENT_ENTRY: TContentDocumentEntry = {
  document: buildTestContentDocument(),
  revision: faker.number.int({ min: 1, max: 50 }),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
};

const MOCK_ASSET_ROW: TContentAssetRow = {
  altText: null,
  altSuggestedLocales: null,
  focalX: null,
  focalY: null,
  createdBy: null,
  deletedAt: null,
  deletedBy: null,
  blurPlaceholder: null,
  width: null,
  height: null,
  ...buildTestContentAsset(),
  tenantId: MOCK_TENANT_ID,
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
};

const mockQueryKey = (): string[] => [MOCK_TENANT_ID, faker.lorem.sentence()];

const loadModule = async (): Promise<typeof TModule> => {
  vi.resetModules();
  return import('./store-document-source');
};

describe(createStoreDocumentSource, () => {
  let createSource: typeof TModule.createStoreDocumentSource;
  let source: TStoreDocumentSource;
  let newerSource: TStoreDocumentSource;
  let run: Mock<() => Promise<unknown>>;
  let queryKey: string[];

  const createSources = () => {
    source = createSource(MOCK_TENANT_ID, MOCK_CONTENT_VERSION);
    newerSource = createSource(MOCK_TENANT_ID, MOCK_NEWER_CONTENT_VERSION);
  };

  beforeEach(async () => {
    listContentDocumentsMock.mockResolvedValue([MOCK_DOCUMENT_ENTRY]);
    listContentAssetsMock.mockResolvedValue([MOCK_ASSET_ROW]);
    run = vi.fn(() => Promise.resolve(MOCK_QUERY_RESULT));
    queryKey = mockQueryKey();
    ({ createStoreDocumentSource: createSource } = await loadModule());
    createSources();
  });

  it("presents the tenant's published copies and assets as store rows", async () => {
    const rows = await source.load(false);

    expect(listContentDocumentsMock).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      CONTENT_COPY.PUBLISHED,
    );
    expect(rows).toEqual({
      documents: [
        {
          draft: null,
          published: MOCK_DOCUMENT_ENTRY.document,
          revision: MOCK_DOCUMENT_ENTRY.revision,
          createdAt: MOCK_DOCUMENT_ENTRY.createdAt,
          updatedAt: MOCK_DOCUMENT_ENTRY.updatedAt,
          deletedAt: null,
        },
      ],
      assets: [
        {
          id: MOCK_ASSET_ROW.id,
          url: MOCK_ASSET_ROW.url,
          mediaType: MOCK_ASSET_ROW.mediaType,
          sizeBytes: MOCK_ASSET_ROW.sizeBytes,
          originalFilename: MOCK_ASSET_ROW.originalFilename,
          blurPlaceholder: MOCK_ASSET_ROW.blurPlaceholder,
          width: MOCK_ASSET_ROW.width,
          height: MOCK_ASSET_ROW.height,
          createdAt: MOCK_ASSET_ROW.createdAt,
          updatedAt: MOCK_ASSET_ROW.updatedAt,
        },
      ],
    });
  });

  it("carries an asset's focal point onto its store row", async () => {
    listContentAssetsMock.mockResolvedValueOnce([
      { ...MOCK_ASSET_ROW, focalX: MOCK_FOCAL_X, focalY: MOCK_FOCAL_Y },
    ]);

    const {
      assets: [asset],
    } = await source.load(false);

    expect(asset?.focalPoint).toEqual({ x: MOCK_FOCAL_X, y: MOCK_FOCAL_Y });
  });

  describe('after a published read', () => {
    beforeEach(async () => {
      await source.load(false);
    });

    it('reads the documents once while the content version holds', async () => {
      await source.load(false);

      expect(listContentDocumentsMock).toHaveBeenCalledOnce();
    });
  });

  describe('after a draft read', () => {
    beforeEach(async () => {
      await source.load(true);
    });

    it('has read the draft copies', () => {
      expect(listContentDocumentsMock).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        CONTENT_COPY.DRAFT,
      );
    });

    it('reads the draft copies again in the next request', async () => {
      await source.load(true);

      expect(listContentDocumentsMock).toHaveBeenCalledTimes(2);
    });
  });

  describe('after a query result is cached', () => {
    beforeEach(async () => {
      await source.cacheQuery(run, queryKey, {});
    });

    it('keeps the result while the content version holds', async () => {
      const result = await source.cacheQuery(run, queryKey, {});

      expect(run).toHaveBeenCalledOnce();
      expect(result).toEqual(MOCK_QUERY_RESULT);
    });

    it('runs the query again after the content version rises', async () => {
      await newerSource.cacheQuery(run, queryKey, {});

      expect(run).toHaveBeenCalledTimes(2);
    });
  });

  describe('within one request', () => {
    beforeEach(async () => {
      vi.doMock('react', withMemoizingReactCache);
      ({ createStoreDocumentSource: createSource } = await loadModule());
      createSources();
    });

    afterEach(() => {
      vi.doUnmock('react');
    });

    it('reads the draft copies at most once', async () => {
      await Promise.all([source.load(true), source.load(true)]);

      expect(listContentDocumentsMock).toHaveBeenCalledOnce();
    });
  });
});
