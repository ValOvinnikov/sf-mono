import { MEDIA_ALT_TEXT_MAX_LENGTH } from '@platform/constants/media';
import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import type { TMediaLibrary } from '@platform/server/content/media/load-media-library';
import type {
  TMediaGridTile,
  TMediaImageDetails,
  TMediaTile,
} from '@platform/server/content/media/media-library-shapes';
import { mockMediaStorage } from '@platform/testing/media/storage';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  BYTES_PER_MB,
  MEDIA_SORT,
  MEDIA_USAGE,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { omit } from 'remeda';

const mediaFaker = createMockFaker(8448);

export const MOCK_MEDIA_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.JPG,
);
export const MOCK_REWRITTEN_FILENAME = mediaFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.SVG,
);
export const MOCK_MEDIA_SAVE_ERROR_MESSAGE = mediaFaker.lorem.sentence();
export const MOCK_BLOB_SUFFIX = mediaFaker.string.alphanumeric(30);
export const MOCK_SVG_VIEWBOX_WIDTH = 120;
export const MOCK_SVG_VIEWBOX_HEIGHT = 80;
// The nine `<g/>` grow by exactly the length of the stripped `<script>`, so the sanitised SVG is as long as the upload.
export const MOCK_SAME_LENGTH_SCRIPTED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MOCK_SVG_VIEWBOX_WIDTH} ${MOCK_SVG_VIEWBOX_HEIGHT}"><script>alert(123)</script>${'<g/>'.repeat(9)}</svg>`;
const MOCK_BLOB_STORE_HOST = `${mediaFaker.string.alphanumeric(16).toLowerCase()}.public.blob.vercel-storage.com`;

export const mockBlobUrl = (pathname: string): string =>
  `https://${MOCK_BLOB_STORE_HOST}/${pathname}`;

export const MOCK_MEDIA_BLOB_PATHNAME = mediaBlobPathname(
  MOCK_TENANT_ID,
  MOCK_MEDIA_FILENAME,
);
export const MOCK_MEDIA_BLOB_URL = mockBlobUrl(MOCK_MEDIA_BLOB_PATHNAME);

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

export const MOCK_MEDIA_UPLOADER_NAME = mediaFaker.person.fullName();
export const MOCK_MEDIA_ALT_TEXT = mediaFaker.lorem.sentence();
export const MOCK_MEDIA_TOO_LONG_ALT_TEXT = 'a'.repeat(
  MEDIA_ALT_TEXT_MAX_LENGTH + 1,
);
const MOCK_MEDIA_DIMENSIONS = { width: 1600, height: 900 };
const MOCK_MEDIA_SIZE_BYTES = 2.5 * BYTES_PER_MB;

export const mockMediaTile = (
  overrides: Partial<TMediaTile> = {},
): TMediaTile => ({
  id: `image-${mediaFaker.string.uuid()}`,
  url: MOCK_MEDIA_BLOB_URL,
  filename: mediaFaker.system.commonFileName(DETECTED_IMAGE_TYPE.JPG),
  isSvg: false,
  blurPlaceholder: null,
  focalX: null,
  focalY: null,
  dimensions: MOCK_MEDIA_DIMENSIONS,
  sizeBytes: MOCK_MEDIA_SIZE_BYTES,
  altText: {},
  ...overrides,
});

export const mockMediaGridTile = (
  overrides: Partial<TMediaGridTile> = {},
): TMediaGridTile => ({
  ...mockMediaTile(),
  isUsed: true,
  ...overrides,
});

export const mockMediaImageDetails = (
  overrides: Partial<TMediaImageDetails> = {},
): TMediaImageDetails => ({
  ...omit(mockMediaTile(), ['blurPlaceholder']),
  createdAt: mediaFaker.date.past(),
  createdByName: MOCK_MEDIA_UPLOADER_NAME,
  ...overrides,
});

export const MOCK_MEDIA_BASE_PATH = adminRoutes.dashboardMedia();
export const MOCK_MEDIA_SEARCH = mediaFaker.lorem.word();

export const mockMediaListQuery = (
  overrides: Partial<TMediaListQuery> = {},
): TMediaListQuery => ({
  search: '',
  sort: MEDIA_SORT.NEWEST,
  usage: MEDIA_USAGE.ALL,
  page: 1,
  ...overrides,
});

export const mockMediaLibrary = (
  overrides: Partial<TMediaLibrary> = {},
): TMediaLibrary => ({
  tiles: [mockMediaGridTile()],
  total: 1,
  totalPages: 1,
  isLibraryEmpty: false,
  openImage: undefined,
  storage: mockMediaStorage(),
  uploadLimits: undefined,
  ...overrides,
});
