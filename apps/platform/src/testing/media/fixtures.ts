import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { HeadBlobResult } from '@vercel/blob';

const mediaFaker = createMockFaker(8448);

export const MOCK_MEDIA_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.JPG,
);
export const MOCK_REWRITTEN_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.SVG,
);
export const MOCK_BLOB_SUFFIX = mediaFaker.string.alphanumeric(30);
export const MOCK_SVG_VIEWBOX_WIDTH = 120;
export const MOCK_SVG_VIEWBOX_HEIGHT = 80;
// The nine `<g/>` grow by exactly the length of the stripped `<script>`, so the sanitised SVG is as long as the upload.
export const MOCK_SAME_LENGTH_SCRIPTED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MOCK_SVG_VIEWBOX_WIDTH} ${MOCK_SVG_VIEWBOX_HEIGHT}"><script>alert(123)</script>${'<g/>'.repeat(9)}</svg>`;
const MOCK_BLOB_STORE_HOST = `${mediaFaker.string.alphanumeric(16).toLowerCase()}.public.blob.vercel-storage.com`;

export const mockBlobUrl = (pathname: string): string =>
  `https://${MOCK_BLOB_STORE_HOST}/${pathname}`;

export const mockMediaHeadResult = (
  overrides: Partial<HeadBlobResult> = {},
): HeadBlobResult => {
  const pathname =
    overrides.pathname ??
    mediaBlobPathname(MOCK_TENANT_ID, MOCK_MEDIA_FILENAME);
  const url = mockBlobUrl(pathname);

  return {
    size: 0,
    uploadedAt: mediaFaker.date.recent(),
    pathname,
    contentType: '',
    contentDisposition: mediaFaker.lorem.word(),
    url,
    downloadUrl: url,
    cacheControl: mediaFaker.lorem.word(),
    etag: mediaFaker.string.uuid(),
    ...overrides,
  };
};

export const MOCK_DENIED_MEDIA_UPLOADER_CASES = [
  {
    scenario: 'a reader',
    context: mockContentEditorContext(MEMBERSHIP_ROLE.READER),
  },
  {
    scenario: 'an archived site',
    context: mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
      deprovisionedAt: MOCK_ARCHIVED_AT,
    }),
  },
];
