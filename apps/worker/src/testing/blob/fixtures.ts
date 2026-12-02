import { faker } from '@faker-js/faker';
import { isUndefined } from '@shinefold/utils/primitives';
import type { ListBlobResult, ListBlobResultBlob } from '@vercel/blob';
import { MOCK_NOW } from '@worker/testing/clock/frozen-clock';

export const MOCK_BLOB_TOKEN = 'test-blob-token';
export const MOCK_BLOB_CURSOR = 'next-page';
export const MOCK_BLOB_DELETE_FAILED = 'blob delete failed';

function mockMediaPathname(): string {
  return `tenants/${faker.string.uuid()}/media/${faker.system.fileName()}`;
}

export function mockListedBlob(
  overrides: Partial<ListBlobResultBlob> = {},
): ListBlobResultBlob {
  const url = faker.internet.url();

  return {
    url,
    downloadUrl: url,
    pathname: mockMediaPathname(),
    size: faker.number.int({ min: 1, max: 1_000_000 }),
    uploadedAt: faker.date.recent({ refDate: MOCK_NOW }),
    etag: faker.string.uuid(),
    ...overrides,
  };
}

export function mockListBlobPage(
  blobs: ListBlobResultBlob[],
  cursor?: string,
): ListBlobResult {
  return { blobs, cursor, hasMore: !isUndefined(cursor) };
}
