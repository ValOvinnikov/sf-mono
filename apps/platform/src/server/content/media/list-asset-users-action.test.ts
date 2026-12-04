import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  OWNER_ONLY_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-permissions';
import { MEDIA_LOG } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { mockContentAssetUse } from '@platform/testing/media/use-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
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

const CONTEXT = mockContentEditorContext();
const [MOCK_TEMPLATE_TYPE = ''] =
  OWNER_ONLY_SECTION_TYPES[OWNER_ONLY_SECTION.TEMPLATES];
const MOCK_POST_USE = mockContentAssetUse();
const MOCK_TEMPLATE_USE = mockContentAssetUse({
  type: MOCK_TEMPLATE_TYPE,
  title: null,
  isUsedByPublishedCopy: false,
});

const { listContentAssetUses } = vi.mocked(queries.contentAssets);

const listUsers = () =>
  listAssetUsersAction(MOCK_TENANT_ID, MOCK_CONTENT_ASSET_ID);

describe(listAssetUsersAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    listContentAssetUses.mockResolvedValue([MOCK_POST_USE, MOCK_TEMPLATE_USE]);
  });

  it('lists each document using the image, with its section where it has one', async () => {
    await expect(listUsers()).resolves.toEqual([
      {
        id: MOCK_POST_USE.id,
        title: MOCK_POST_USE.title,
        section: CONTENT_SECTION.POSTS,
      },
      {
        id: MOCK_TEMPLATE_USE.id,
        title: mockUntitledTitle(MOCK_TEMPLATE_TYPE),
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
