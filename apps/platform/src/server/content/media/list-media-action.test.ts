import { MEDIA_LOG, MEDIA_PAGE_SIZE } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_MEDIA_FILENAME,
  MOCK_MEDIA_SEARCH,
} from '@platform/testing/media/fixtures';
import { mockMediaStorage } from '@platform/testing/media/storage';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { mockMediaContentAssetRow } from '@shinefold/db/testing/content-assets/fixtures';

import { listMediaAction } from './list-media-action';
import { loadMediaStorageState } from './load-media-storage-state';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/content/media/load-media-storage-state', () => ({
  loadMediaStorageState: vi.fn(),
}));
vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { listContentAssetsPage: vi.fn() } },
}));

const MOCK_ROW = mockMediaContentAssetRow(MOCK_TENANT_ID, {
  originalFilename: MOCK_MEDIA_FILENAME,
});
const MOCK_STORAGE_STATE = {
  storage: mockMediaStorage(),
  uploadLimits: undefined,
};
const MOCK_PAGE = 2;
const MOCK_TOTAL = MEDIA_PAGE_SIZE + 1;

const { listContentAssetsPage } = vi.mocked(queries.contentAssets);

const listMedia = (
  overrides: Partial<{ tenantId: string; page: number }> = {},
) =>
  listMediaAction({
    tenantId: MOCK_TENANT_ID,
    search: MOCK_MEDIA_SEARCH,
    sort: MEDIA_SORT.NAME,
    usage: MEDIA_USAGE.UNUSED,
    page: MOCK_PAGE,
    ...overrides,
  });

describe(listMediaAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockContentEditorContext(),
    );
    vi.mocked(loadMediaStorageState).mockResolvedValue(MOCK_STORAGE_STATE);
    listContentAssetsPage.mockResolvedValue({
      rows: [MOCK_ROW],
      total: MOCK_TOTAL,
    });
  });

  it('loads one page of the site’s images with its storage state', async () => {
    await expect(listMedia()).resolves.toEqual({
      isLoaded: true,
      tiles: [
        expect.objectContaining({
          id: MOCK_ROW.id,
          filename: MOCK_MEDIA_FILENAME,
          sizeBytes: MOCK_ROW.sizeBytes,
          isUsed: MOCK_ROW.isUsed,
        }),
      ],
      total: MOCK_TOTAL,
      totalPages: 2,
      isLibraryEmpty: false,
      canUpgrade: false,
      ...MOCK_STORAGE_STATE,
    });
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(listContentAssetsPage).toHaveBeenCalledWith(MOCK_TENANT_ID, {
      search: MOCK_MEDIA_SEARCH,
      sort: MEDIA_SORT.NAME,
      usage: MEDIA_USAGE.UNUSED,
      page: MOCK_PAGE,
      pageSize: MEDIA_PAGE_SIZE,
    });
  });

  it.each([
    { scenario: 'a malformed site id', input: { tenantId: '' } },
    { scenario: 'a page before the first', input: { page: 0 } },
  ])('loads nothing for $scenario', async ({ input }) => {
    await expect(listMedia(input)).resolves.toEqual({ isLoaded: false });
    expect(listContentAssetsPage).not.toHaveBeenCalled();
  });

  it('logs and loads nothing when the images cannot be read', async () => {
    listContentAssetsPage.mockRejectedValueOnce(new Error());

    await expect(listMedia()).resolves.toEqual({ isLoaded: false });
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.LIST_FAILED,
      expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
    );
  });
});
