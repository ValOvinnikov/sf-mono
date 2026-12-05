import {
  CONTENT_TRASH_ITEM_KIND,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TYPE_NAME,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_TRASH_NOT_FOUND,
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import { MOCK_MEDIA_BLOB_URL } from '@platform/testing/media/fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';

import { deleteContentTrashItemForeverAction } from './delete-content-trash-item-forever-action';
import { deleteTrashedFiles } from './delete-trashed-files';
import { recordContentAuditEvent } from './record-content-audit-event';

vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./delete-trashed-files');
vi.mock('./record-content-audit-event');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { deleteContentDocumentForever: vi.fn() },
    contentAssets: { deleteContentAssetForever: vi.fn() },
  },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const { deleteContentDocumentForever } = vi.mocked(queries.contentDocuments);
const { deleteContentAssetForever } = vi.mocked(queries.contentAssets);

const deleteDocumentForever = () =>
  deleteContentTrashItemForeverAction(
    MOCK_TENANT_ID,
    CONTENT_TRASH_ITEM_KIND.DOCUMENT,
    MOCK_CONTENT_DOCUMENT_ID,
  );

const deleteImageForever = () =>
  deleteContentTrashItemForeverAction(
    MOCK_TENANT_ID,
    CONTENT_TRASH_ITEM_KIND.IMAGE,
    MOCK_CONTENT_ASSET_ID,
  );

describe(deleteContentTrashItemForeverAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockMembershipContext(MOCK_TENANT),
    );
    deleteContentDocumentForever.mockResolvedValue({
      type: MOCK_LINK_TYPE_NAME,
    });
    deleteContentAssetForever.mockResolvedValue({
      fileUrl: MOCK_MEDIA_BLOB_URL,
    });
  });

  it('lets the owner delete a trashed document for good', async () => {
    const result = await deleteDocumentForever();

    expect(deleteContentDocumentForever).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(deleteTrashedFiles).not.toHaveBeenCalled();
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('records deleting a document for good in the audit log', async () => {
    await deleteDocumentForever();

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_DELETED_FOREVER,
      {
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        documentType: MOCK_LINK_TYPE_NAME,
      },
    );
  });

  it('refuses an editor without deleting', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(deleteImageForever()).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_ALLOWED),
    );
    expect(deleteContentAssetForever).not.toHaveBeenCalled();
  });

  it('refuses a document that is not in the trash', async () => {
    deleteContentDocumentForever.mockResolvedValueOnce(undefined);

    await expect(deleteDocumentForever()).resolves.toEqual(
      MOCK_TRASH_NOT_FOUND,
    );
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('lets an operator delete an image for good with its file', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockOperatorMembershipContext(MOCK_TENANT),
    );

    const result = await deleteImageForever();

    expect(deleteContentAssetForever).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_ASSET_ID,
    );
    expect(deleteTrashedFiles).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, [
      MOCK_MEDIA_BLOB_URL,
    ]);
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('records deleting an image for good in the audit log', async () => {
    await deleteImageForever();

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_DELETED_FOREVER,
      { assetId: MOCK_CONTENT_ASSET_ID },
    );
  });

  it('leaves a starter placeholder’s shared file alone', async () => {
    deleteContentAssetForever.mockResolvedValueOnce({ fileUrl: undefined });

    await expect(deleteImageForever()).resolves.toEqual(MOCK_TRASH_SUCCESS);
    expect(deleteTrashedFiles).not.toHaveBeenCalled();
  });

  it('refuses an image that is not in the trash', async () => {
    deleteContentAssetForever.mockResolvedValueOnce(undefined);

    await expect(deleteImageForever()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
    expect(deleteTrashedFiles).not.toHaveBeenCalled();
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });
});
