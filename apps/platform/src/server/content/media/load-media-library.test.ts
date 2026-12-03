import { MEDIA_PAGE_SIZE } from '@platform/constants/media';
import { resolveMediaUploadAllowance } from '@platform/server/content/media/media-upload-allowance';
import { MOCK_MEDIA_UPLOADER_NAME } from '@platform/testing/media/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_ARCHIVED_AT } from '@platform/testing/tenants/fixtures';
import { mediaListHref } from '@platform/utils/media-list-query/media-list-query';
import { MEDIA_SORT, MEDIA_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { TContentAssetDetails } from '@shinefold/db/queries/content-assets/get-content-asset/get-content-asset';
import type { TMediaContentAsset } from '@shinefold/db/queries/content-assets/list-content-assets-page/list-content-assets-page';
import { redirect } from 'next/navigation';

import { loadMediaLibrary } from './load-media-library';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentAssets: {
      listContentAssetsPage: vi.fn(),
      getContentAsset: vi.fn(),
    },
  },
}));
vi.mock('@platform/server/content/media/media-upload-allowance', () => ({
  resolveMediaUploadAllowance: vi.fn(),
}));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));

const BASE_PATH = '/dashboard/content/media';
const IMAGE_ID = 'image-harbour';
const LIST_QUERY = {
  search: 'harbour',
  sort: MEDIA_SORT.NAME,
  page: 1,
  image: IMAGE_ID,
};
const ALLOWANCE = {
  tenantId: 'tenant',
  userId: 'user',
  uploadLimitBytes: 1000,
  storageLimitBytes: 5000,
  remainingBytes: 4000,
};

const ASSET: TMediaContentAsset = {
  id: IMAGE_ID,
  url: 'https://store.public.blob.vercel-storage.com/harbour.svg',
  mediaType: MEDIA_TYPE.SVG,
  sizeBytes: 1200,
  width: null,
  height: null,
  blurPlaceholder: null,
  originalFilename: 'harbour.svg',
  focalX: 0.25,
  focalY: 0.75,
  altText: null,
};

const { tenant } = mockContentEditorContext();
const UPLOADED_AT = new Date('2026-11-30T10:00:00.000Z');

const DETAILS: TContentAssetDetails = {
  ...ASSET,
  tenantId: tenant.id,
  width: 640,
  height: 480,
  createdAt: UPLOADED_AT,
  updatedAt: UPLOADED_AT,
  createdBy: null,
  deletedAt: null,
  deletedBy: null,
  createdByName: MOCK_MEDIA_UPLOADER_NAME,
};

describe(loadMediaLibrary, () => {
  beforeEach(() => {
    vi.mocked(queries.contentAssets.listContentAssetsPage).mockResolvedValue({
      rows: [ASSET],
      total: 1,
    });
    vi.mocked(queries.contentAssets.getContentAsset).mockResolvedValue(DETAILS);
    vi.mocked(resolveMediaUploadAllowance).mockResolvedValue(ALLOWANCE);
  });

  it('loads one page of the site’s images with the open image and the upload limits', async () => {
    const library = await loadMediaLibrary({
      tenant,
      listQuery: LIST_QUERY,
      basePath: BASE_PATH,
    });

    expect(queries.contentAssets.listContentAssetsPage).toHaveBeenCalledWith(
      tenant.id,
      {
        search: LIST_QUERY.search,
        sort: LIST_QUERY.sort,
        page: LIST_QUERY.page,
        pageSize: MEDIA_PAGE_SIZE,
      },
    );
    expect(queries.contentAssets.getContentAsset).toHaveBeenCalledWith(
      tenant.id,
      IMAGE_ID,
    );
    expect(library).toEqual({
      tiles: [
        {
          id: IMAGE_ID,
          url: ASSET.url,
          filename: ASSET.originalFilename,
          isSvg: true,
          blurPlaceholder: null,
          focalX: ASSET.focalX,
          focalY: ASSET.focalY,
        },
      ],
      total: 1,
      totalPages: 1,
      openImage: {
        id: IMAGE_ID,
        url: ASSET.url,
        filename: ASSET.originalFilename,
        isSvg: true,
        focalX: ASSET.focalX,
        focalY: ASSET.focalY,
        dimensions: { width: DETAILS.width, height: DETAILS.height },
        sizeBytes: ASSET.sizeBytes,
        createdAt: DETAILS.createdAt,
        createdByName: DETAILS.createdByName,
      },
      uploadLimits: {
        tenantId: ALLOWANCE.tenantId,
        uploadLimitBytes: ALLOWANCE.uploadLimitBytes,
        remainingBytes: ALLOWANCE.remainingBytes,
      },
    });
  });

  it('looks up no image when none is open', async () => {
    const { openImage } = await loadMediaLibrary({
      tenant,
      listQuery: { ...LIST_QUERY, image: undefined },
      basePath: BASE_PATH,
    });

    expect(openImage).toBeUndefined();
    expect(queries.contentAssets.getContentAsset).not.toHaveBeenCalled();
  });

  it('opens no panel for an image that is unknown or in the trash', async () => {
    vi.mocked(queries.contentAssets.getContentAsset).mockResolvedValue(
      undefined,
    );

    const { openImage } = await loadMediaLibrary({
      tenant,
      listQuery: LIST_QUERY,
      basePath: BASE_PATH,
    });

    expect(openImage).toBeUndefined();
  });

  it('offers no upload on an archived site', async () => {
    const { tenant: archivedTenant } = mockContentEditorContext(
      MEMBERSHIP_ROLE.EDITOR,
      { deprovisionedAt: MOCK_ARCHIVED_AT },
    );

    const { uploadLimits } = await loadMediaLibrary({
      tenant: archivedTenant,
      listQuery: LIST_QUERY,
      basePath: BASE_PATH,
    });

    expect(uploadLimits).toBeUndefined();
    expect(resolveMediaUploadAllowance).not.toHaveBeenCalled();
  });

  it('sends a page past the end to the last page', async () => {
    vi.mocked(queries.contentAssets.listContentAssetsPage).mockResolvedValue({
      rows: [],
      total: 1,
    });

    await loadMediaLibrary({
      tenant,
      listQuery: { ...LIST_QUERY, page: 4 },
      basePath: BASE_PATH,
    });

    expect(redirect).toHaveBeenCalledWith(
      mediaListHref(BASE_PATH, { ...LIST_QUERY, page: 1 }),
    );
  });
});
