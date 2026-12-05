import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_TRASH_SERVER_ERROR,
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import { MOCK_MEDIA_BLOB_URL } from '@platform/testing/media/fixtures';
import {
  mockEditorMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';

import { deleteTrashedFiles } from './delete-trashed-files';
import { emptyContentTrashAction } from './empty-content-trash-action';
import { recordContentAuditEvent } from './record-content-audit-event';

vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./delete-trashed-files');
vi.mock('./record-content-audit-event');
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
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockOperatorMembershipContext(MOCK_TENANT),
    );
    emptyContentTrash.mockResolvedValue(1);
    emptyContentAssetTrash.mockResolvedValue({
      count: 1,
      fileUrls: [MOCK_MEDIA_BLOB_URL],
    });
  });

  it('lets an operator empty documents and images with their files', async () => {
    const result = await emptyContentTrashAction(MOCK_TENANT_ID);

    expect(emptyContentTrash).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
    expect(emptyContentAssetTrash).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
    );
    expect(deleteTrashedFiles).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, [
      MOCK_MEDIA_BLOB_URL,
    ]);
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('records how many documents and images it emptied in the audit log', async () => {
    emptyContentTrash.mockResolvedValueOnce(2);

    await emptyContentTrashAction(MOCK_TENANT_ID);

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_TRASH_EMPTIED,
      { count: 3 },
    );
  });

  it('records nothing when the trash was already empty', async () => {
    emptyContentTrash.mockResolvedValueOnce(0);
    emptyContentAssetTrash.mockResolvedValueOnce({ count: 0, fileUrls: [] });

    await emptyContentTrashAction(MOCK_TENANT_ID);

    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('keeps images and their files when emptying documents fails', async () => {
    emptyContentTrash.mockRejectedValueOnce(new Error());

    await expect(emptyContentTrashAction(MOCK_TENANT_ID)).resolves.toEqual(
      MOCK_TRASH_SERVER_ERROR,
    );
    expect(emptyContentAssetTrash).not.toHaveBeenCalled();
    expect(deleteTrashedFiles).not.toHaveBeenCalled();
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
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
