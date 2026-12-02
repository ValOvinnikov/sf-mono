import { faker } from '@faker-js/faker';
import type { TContentDocument } from '@shinefold/config';
import type {
  TStoreAssetRow,
  TStoreCacheQuery,
  TStoreDocumentRow,
  TStoreRows,
  TTenantStoreContext,
} from '@shinefold/service/store/context/context';
import { createMockFaker } from '@shinefold/service/testing/mock-faker';

const mockFaker = createMockFaker(8353);

export const MOCK_STORE_TENANT_ID = mockFaker.string.uuid();

function runUncached(
  ...[run]: Parameters<TStoreCacheQuery>
): ReturnType<TStoreCacheQuery> {
  return run();
}

export function mockStoreDocument(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return {
    _id: faker.string.uuid(),
    _type: 'page_post',
    title: faker.lorem.sentence(),
    slug: { current: faker.lorem.slug() },
    ...overrides,
  };
}

export function mockStoreDocumentRow(
  overrides: Partial<TStoreDocumentRow> = {},
): TStoreDocumentRow {
  return {
    draft: null,
    published: mockStoreDocument(),
    revision: faker.number.int({ min: 1, max: 50 }),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    deletedAt: null,
    ...overrides,
  };
}

export function mockStoreAssetRow(
  overrides: Partial<TStoreAssetRow> = {},
): TStoreAssetRow {
  return {
    id: faker.string.uuid(),
    url: faker.image.url(),
    mediaType: faker.system.mimeType(),
    sizeBytes: faker.number.int({ min: 1, max: 5_000_000 }),
    originalFilename: faker.system.fileName(),
    blurPlaceholder: faker.image.dataUri(),
    width: faker.number.int({ min: 1, max: 4000 }),
    height: faker.number.int({ min: 1, max: 4000 }),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    ...overrides,
  };
}

export function mockStoreTenant(
  rows: Partial<TStoreRows> = {},
  overrides: Partial<TTenantStoreContext> = {},
): TTenantStoreContext {
  return {
    tenantId: MOCK_STORE_TENANT_ID,
    documentSource: {
      load: vi.fn(() =>
        Promise.resolve({ documents: [], assets: [], ...rows }),
      ),
      cacheQuery: vi.fn(runUncached),
    },
    ...overrides,
  };
}
