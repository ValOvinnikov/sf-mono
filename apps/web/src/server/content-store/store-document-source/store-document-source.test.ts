import { faker } from '@faker-js/faker';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents/content-document-copy';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import type { TStoreDocumentSource } from '@shinefold/service';
import { withMemoizingReactCache } from '@web/testing/shared/react-cache/memoizing-react-cache';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';
import type { Mock } from 'vitest';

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
  document: { _id: faker.string.uuid(), _type: 'page_post' },
  revision: faker.number.int({ min: 1, max: 50 }),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
};

const MOCK_ASSET_ROW: TContentAssetRow = {
  tenantId: MOCK_TENANT_ID,
  id: faker.string.uuid(),
  url: faker.image.url(),
  mediaType: faker.system.mimeType(),
  sizeBytes: faker.number.int({ min: 1, max: 5_000_000 }),
  width: faker.number.int({ min: 1, max: 4000 }),
  height: faker.number.int({ min: 1, max: 4000 }),
  blurPlaceholder: faker.image.dataUri(),
  originalFilename: faker.system.fileName(),
  altText: null,
  focalX: null,
  focalY: null,
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  createdBy: null,
  deletedAt: null,
  deletedBy: null,
};

const mockQueryKey = (): string[] => [MOCK_TENANT_ID, faker.lorem.sentence()];

const loadModule = async (): Promise<typeof TModule> => {
  vi.resetModules();
  return import('./store-document-source');
};

describe('createStoreDocumentSource', () => {
  let createStoreDocumentSource: typeof TModule.createStoreDocumentSource;
  let source: TStoreDocumentSource;
  let newerSource: TStoreDocumentSource;
  let run: Mock<() => Promise<unknown>>;
  let queryKey: string[];

  const createSources = () => {
    source = createStoreDocumentSource(MOCK_TENANT_ID, MOCK_CONTENT_VERSION);
    newerSource = createStoreDocumentSource(
      MOCK_TENANT_ID,
      MOCK_NEWER_CONTENT_VERSION,
    );
  };

  beforeEach(async () => {
    listContentDocumentsMock.mockResolvedValue([MOCK_DOCUMENT_ENTRY]);
    listContentAssetsMock.mockResolvedValue([MOCK_ASSET_ROW]);
    run = vi.fn(() => Promise.resolve(MOCK_QUERY_RESULT));
    queryKey = mockQueryKey();
    ({ createStoreDocumentSource } = await loadModule());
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

    it('reads the documents again after the content version rises', async () => {
      await newerSource.load(false);

      expect(listContentDocumentsMock).toHaveBeenCalledTimes(2);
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
      ({ createStoreDocumentSource } = await loadModule());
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
