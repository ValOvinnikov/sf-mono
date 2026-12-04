import { MEDIA_PAGE_SIZE } from '@platform/constants/media';
import { resolveMediaUploadAllowance } from '@platform/server/content/media/resolve-media-upload-allowance';
import { MOCK_SIGN_IN_USER_ID } from '@platform/testing/auth/fixtures';
import { MOCK_WEB_APP_URL } from '@platform/testing/env/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import {
  MOCK_MEDIA_ALT_TEXT,
  MOCK_MEDIA_BASE_PATH,
  MOCK_MEDIA_FILENAME,
  MOCK_MEDIA_SEARCH,
  MOCK_MEDIA_UPLOADER_NAME,
  mockBlobUrl,
  mockMediaListQuery,
} from '@platform/testing/media/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { mediaListHref } from '@platform/utils/media-list-query/media-list-query';
import {
  LOCALE_ISO_CODES,
  MEDIA_SORT,
  MEDIA_USAGE,
  MEDIA_TYPE,
} from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import {
  MOCK_FOCAL_POINT,
  MOCK_STARTER_IMAGE_URL,
  mockMediaContentAssetRow,
} from '@shinefold/db/testing/content-assets/fixtures';
import { redirect } from 'next/navigation';

import { loadMediaLibrary } from './load-media-library';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentAssets: {
      listContentAssetsPage: vi.fn(),
      getContentAsset: vi.fn(),
      sumContentAssetStorageBytes: vi.fn(),
    },
  },
}));
vi.mock(
  '@platform/server/content/media/resolve-media-upload-allowance',
  () => ({
    resolveMediaUploadAllowance: vi.fn(),
  }),
);
vi.mock('@platform/utils/env/env');
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));

const MOCK_ALLOWANCE = {
  tenantId: MOCK_TENANT_ID,
  userId: MOCK_SIGN_IN_USER_ID,
  uploadLimitBytes: 1000,
  storageLimitBytes: 5000,
  usedBytes: 1000,
  remainingBytes: 4000,
};
const MOCK_ARCHIVED_USED_BYTES = 7000;
const MOCK_DIMENSIONS = { width: 640, height: 480 };
const MOCK_ALT_TEXT = { [LOCALE_ISO_CODES.EN]: MOCK_MEDIA_ALT_TEXT };
const MOCK_ASSET = mockMediaContentAssetRow(MOCK_TENANT_ID, {
  url: mockBlobUrl(MOCK_MEDIA_FILENAME),
  mediaType: MEDIA_TYPE.SVG,
  originalFilename: MOCK_MEDIA_FILENAME,
  ...MOCK_DIMENSIONS,
  altText: MOCK_ALT_TEXT,
  focalX: MOCK_FOCAL_POINT.x,
  focalY: MOCK_FOCAL_POINT.y,
  createdByName: MOCK_MEDIA_UPLOADER_NAME,
});
const MOCK_LIST_QUERY = mockMediaListQuery({
  search: MOCK_MEDIA_SEARCH,
  sort: MEDIA_SORT.NAME,
  usage: MEDIA_USAGE.USED,
  image: MOCK_ASSET.id,
});
const { tenant } = mockContentEditorContext();

const load = (
  overrides: Partial<Parameters<typeof loadMediaLibrary>[0]> = {},
) =>
  loadMediaLibrary({
    tenant,
    listQuery: MOCK_LIST_QUERY,
    basePath: MOCK_MEDIA_BASE_PATH,
    ...overrides,
  });

describe(loadMediaLibrary, () => {
  beforeEach(() => {
    vi.mocked(queries.contentAssets.listContentAssetsPage).mockResolvedValue({
      rows: [MOCK_ASSET],
      total: 1,
    });
    vi.mocked(queries.contentAssets.getContentAsset).mockResolvedValue(
      MOCK_ASSET,
    );
    vi.mocked(resolveMediaUploadAllowance).mockResolvedValue(MOCK_ALLOWANCE);
    mockedEnv.WEB_APP_URL = undefined;
  });

  it('loads one page of the site’s images with the open image and the upload limits', async () => {
    const library = await load();

    expect(queries.contentAssets.listContentAssetsPage).toHaveBeenCalledWith(
      tenant.id,
      {
        search: MOCK_MEDIA_SEARCH,
        sort: MEDIA_SORT.NAME,
        usage: MEDIA_USAGE.USED,
        page: 1,
        pageSize: MEDIA_PAGE_SIZE,
      },
    );
    expect(queries.contentAssets.getContentAsset).toHaveBeenCalledWith(
      tenant.id,
      MOCK_ASSET.id,
    );
    expect(library).toEqual({
      tiles: [
        {
          id: MOCK_ASSET.id,
          url: MOCK_ASSET.url,
          filename: MOCK_MEDIA_FILENAME,
          isSvg: true,
          blurPlaceholder: MOCK_ASSET.blurPlaceholder,
          focalX: MOCK_FOCAL_POINT.x,
          focalY: MOCK_FOCAL_POINT.y,
          dimensions: MOCK_DIMENSIONS,
          sizeBytes: MOCK_ASSET.sizeBytes,
          altText: MOCK_ALT_TEXT,
          isUsed: MOCK_ASSET.isUsed,
        },
      ],
      total: 1,
      totalPages: 1,
      isLibraryEmpty: false,
      openImage: {
        id: MOCK_ASSET.id,
        url: MOCK_ASSET.url,
        filename: MOCK_MEDIA_FILENAME,
        isSvg: true,
        focalX: MOCK_FOCAL_POINT.x,
        focalY: MOCK_FOCAL_POINT.y,
        dimensions: MOCK_DIMENSIONS,
        sizeBytes: MOCK_ASSET.sizeBytes,
        createdAt: MOCK_ASSET.createdAt,
        createdByName: MOCK_MEDIA_UPLOADER_NAME,
        altText: MOCK_ALT_TEXT,
      },
      storage: {
        usedBytes: MOCK_ALLOWANCE.usedBytes,
        allowanceBytes: MOCK_ALLOWANCE.storageLimitBytes,
      },
      uploadLimits: {
        tenantId: MOCK_TENANT_ID,
        uploadLimitBytes: MOCK_ALLOWANCE.uploadLimitBytes,
        remainingBytes: MOCK_ALLOWANCE.remainingBytes,
      },
    });
  });

  it('serves a starter image from the web app’s origin', async () => {
    const starter = { ...MOCK_ASSET, url: MOCK_STARTER_IMAGE_URL };
    const starterUrl = new URL(
      MOCK_STARTER_IMAGE_URL,
      MOCK_WEB_APP_URL,
    ).toString();
    vi.mocked(queries.contentAssets.listContentAssetsPage).mockResolvedValue({
      rows: [starter],
      total: 1,
    });
    vi.mocked(queries.contentAssets.getContentAsset).mockResolvedValue(starter);
    mockedEnv.WEB_APP_URL = MOCK_WEB_APP_URL;

    const { tiles, openImage } = await load();

    expect(tiles[0]?.url).toBe(starterUrl);
    expect(openImage?.url).toBe(starterUrl);
  });

  it('keeps an uploaded image’s own address', async () => {
    mockedEnv.WEB_APP_URL = MOCK_WEB_APP_URL;

    const { tiles } = await load();

    expect(tiles[0]?.url).toBe(MOCK_ASSET.url);
  });

  it('looks up no image when none is open', async () => {
    const { openImage } = await load({
      listQuery: { ...MOCK_LIST_QUERY, image: undefined },
    });

    expect(openImage).toBeUndefined();
    expect(queries.contentAssets.getContentAsset).not.toHaveBeenCalled();
  });

  it('opens no panel for an image that is unknown or in the trash', async () => {
    vi.mocked(queries.contentAssets.getContentAsset).mockResolvedValue(
      undefined,
    );

    const { openImage } = await load();

    expect(openImage).toBeUndefined();
  });

  it('offers no upload on an archived site but still shows its storage', async () => {
    const { tenant: archivedTenant } = mockContentEditorContext(
      MEMBERSHIP_ROLE.EDITOR,
      { deprovisionedAt: MOCK_ARCHIVED_AT },
    );
    vi.mocked(
      queries.contentAssets.sumContentAssetStorageBytes,
    ).mockResolvedValue(MOCK_ARCHIVED_USED_BYTES);

    const { uploadLimits, storage } = await load({ tenant: archivedTenant });

    expect(uploadLimits).toBeUndefined();
    expect(resolveMediaUploadAllowance).not.toHaveBeenCalled();
    expect(storage).toEqual({
      usedBytes: MOCK_ARCHIVED_USED_BYTES,
      allowanceBytes: archivedTenant.entitlements.mediaStorageBytes,
    });
  });

  it('sends a page past the end to the last page', async () => {
    vi.mocked(queries.contentAssets.listContentAssetsPage).mockResolvedValue({
      rows: [],
      total: 1,
    });

    await load({ listQuery: { ...MOCK_LIST_QUERY, page: 4 } });

    expect(redirect).toHaveBeenCalledWith(
      mediaListHref(MOCK_MEDIA_BASE_PATH, { ...MOCK_LIST_QUERY, page: 1 }),
    );
  });
});
