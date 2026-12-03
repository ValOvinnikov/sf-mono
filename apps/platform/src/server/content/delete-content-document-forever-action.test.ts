import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_TRASH_NOT_FOUND,
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { deleteContentDocumentForeverAction } from './delete-content-document-forever-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { deleteContentDocumentForever: vi.fn() } },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const { deleteContentDocumentForever } = vi.mocked(queries.contentDocuments);

const deleteForever = () =>
  deleteContentDocumentForeverAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID);

describe(deleteContentDocumentForeverAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockMembershipContext(MOCK_TENANT),
    );
    deleteContentDocumentForever.mockResolvedValue(true);
  });

  it('lets the owner delete a trashed document for good', async () => {
    const result = await deleteForever();

    expect(deleteContentDocumentForever).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('refuses an editor without deleting', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(deleteForever()).resolves.toEqual(
      mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_ALLOWED),
    );
    expect(deleteContentDocumentForever).not.toHaveBeenCalled();
  });

  it('refuses a document that is not in the trash', async () => {
    deleteContentDocumentForever.mockResolvedValueOnce(false);

    await expect(deleteForever()).resolves.toEqual(MOCK_TRASH_NOT_FOUND);
  });
});
