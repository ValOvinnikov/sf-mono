import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MEDIA_LOG } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';

import { listAssetUsersAction } from './list-asset-users-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { listContentAssetUses: vi.fn() } },
}));

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_POST_ID = 'post-1';
const MOCK_MODULE_ID = 'module-1';
const MOCK_POST_TITLE = 'Spring sale';
const MOCK_MODULE_TYPE = 'module_cta';

const { listContentAssetUses } = vi.mocked(queries.contentAssets);

const listUsers = () =>
  listAssetUsersAction(MOCK_TENANT_ID, MOCK_CONTENT_ASSET_ID);

describe(listAssetUsersAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    listContentAssetUses.mockResolvedValue([
      {
        id: MOCK_POST_ID,
        type: POST_PAGE_TYPE,
        language: undefined,
        title: MOCK_POST_TITLE,
        isUsedByPublishedCopy: true,
      },
      {
        id: MOCK_MODULE_ID,
        type: MOCK_MODULE_TYPE,
        language: undefined,
        title: null,
        isUsedByPublishedCopy: false,
      },
    ]);
  });

  it('lists each document using the image, with its section where it has one', async () => {
    await expect(listUsers()).resolves.toEqual([
      {
        id: MOCK_POST_ID,
        title: MOCK_POST_TITLE,
        section: CONTENT_SECTION.POSTS,
      },
      {
        id: MOCK_MODULE_ID,
        title: mockUntitledTitle(MOCK_MODULE_TYPE),
        section: undefined,
      },
    ]);
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(listContentAssetUses).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_ASSET_ID,
      expect.objectContaining({ [POST_PAGE_TYPE]: expect.any(String) }),
    );
  });

  it('loads nothing for a malformed site id', async () => {
    await expect(
      listAssetUsersAction('', MOCK_CONTENT_ASSET_ID),
    ).resolves.toBeUndefined();
    expect(listContentAssetUses).not.toHaveBeenCalled();
  });

  it('logs and loads nothing when the uses cannot be read', async () => {
    listContentAssetUses.mockRejectedValueOnce(new Error());

    await expect(listUsers()).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.USES_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        assetId: MOCK_CONTENT_ASSET_ID,
      }),
    );
  });
});
