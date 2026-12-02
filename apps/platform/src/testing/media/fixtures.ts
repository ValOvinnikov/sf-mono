import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import {
  mockMembership,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import {
  MOCK_ARCHIVED_AT,
  MOCK_POSTGRES_CONTENT_SOURCE,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { CONTENT_SOURCE, MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import type { HeadBlobResult } from '@vercel/blob';
import sharp from 'sharp';

const mediaFaker = createMockFaker(8448);

export const MOCK_MEDIA_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.JPG,
);
export const MOCK_REWRITTEN_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.SVG,
);
export const MOCK_MEDIA_WIDTH = 48;
export const MOCK_MEDIA_HEIGHT = 32;
export const MOCK_SVG_VIEWBOX_WIDTH = 120;
export const MOCK_SVG_VIEWBOX_HEIGHT = 80;
export const MOCK_MEDIA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MOCK_SVG_VIEWBOX_WIDTH} ${MOCK_SVG_VIEWBOX_HEIGHT}"><script>alert(1)</script><circle cx="10" cy="10" r="5"/></svg>`;
const MOCK_BLOB_STORE_HOST = `${mediaFaker.string.alphanumeric(16).toLowerCase()}.public.blob.vercel-storage.com`;

export const mockContentEditorContext = (overrides: Partial<TTenant> = {}) =>
  mockMembershipContext(
    mockReadyTenant({
      id: MOCK_TENANT_ID,
      ...MOCK_POSTGRES_CONTENT_SOURCE,
      ...overrides,
    }),
  );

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

export const buildJpegBuffer = (
  width = MOCK_MEDIA_WIDTH,
  height = MOCK_MEDIA_HEIGHT,
): Promise<Buffer> =>
  sharp({ create: { width, height, channels: 3, background: '#336699' } })
    .jpeg()
    .toBuffer();

export const DENIED_MEDIA_UPLOADER_CASES = [
  {
    scenario: 'a reader',
    context: mockMembershipContext(
      mockContentEditorContext().tenant,
      mockMembership({ role: MEMBERSHIP_ROLE.READER }),
    ),
  },
  {
    scenario: 'a Sanity site',
    context: mockContentEditorContext({ contentSource: CONTENT_SOURCE.SANITY }),
  },
  {
    scenario: 'an archived site',
    context: mockContentEditorContext({ deprovisionedAt: MOCK_ARCHIVED_AT }),
  },
];
