import {
  MOCK_MEDIA_BLOB_PATHNAME,
  MOCK_MEDIA_BLOB_URL,
  mockBlobUrl,
} from '@platform/testing/media/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { HeadBlobResult } from '@vercel/blob';

const blobHeadFaker = createMockFaker(8799);

export const mockMediaHeadResult = (
  overrides: Partial<HeadBlobResult> = {},
): HeadBlobResult => {
  const { pathname = MOCK_MEDIA_BLOB_PATHNAME } = overrides;
  const url =
    pathname === MOCK_MEDIA_BLOB_PATHNAME
      ? MOCK_MEDIA_BLOB_URL
      : mockBlobUrl(pathname);

  return {
    size: 0,
    uploadedAt: blobHeadFaker.date.recent(),
    pathname,
    contentType: '',
    contentDisposition: blobHeadFaker.lorem.word(),
    url,
    downloadUrl: url,
    cacheControl: blobHeadFaker.lorem.word(),
    etag: blobHeadFaker.string.uuid(),
    ...overrides,
  };
};
