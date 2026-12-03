import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_TRASH_SUCCESS,
  MOCK_TRASHED_FILE_URL,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { deleteTrashedFiles } from './delete-trashed-files';
import { emptyContentTrashAction } from './empty-content-trash-action';

vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./delete-trashed-files');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { emptyContentTrash: vi.fn() },
    contentAssets: { emptyContentAssetTrash: vi.fn() },
  },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const { emptyContentTrash } = vi.mocked(queries.contentDocuments);
const { emptyContentAssetTrash } = vi.mocked(queries.contentAssets);

describe(emptyContentTrashAction, () => {
  beforeEach(() => {
    emptyContentTrash.mockResolvedValue(1);
    emptyContentAssetTrash.mockResolvedValue([MOCK_TRASHED_FILE_URL]);
  });

  it('lets an operator empty documents and images with their files', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockOperatorMembershipContext(MOCK_TENANT),
    );

    const result = await emptyContentTrashAction(MOCK_TENANT_ID);

    expect(emptyContentTrash).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
    expect(emptyContentAssetTrash).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
    );
    expect(deleteTrashedFiles).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, [
      MOCK_TRASHED_FILE_URL,
    ]);
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('refuses an editor without emptying', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(emptyContentTrashAction(MOCK_TENANT_ID)).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_ALLOWED),
    );
    expect(emptyContentTrash).not.toHaveBeenCalled();
    expect(emptyContentAssetTrash).not.toHaveBeenCalled();
  });
});
