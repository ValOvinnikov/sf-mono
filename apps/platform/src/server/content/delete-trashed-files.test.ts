import { CONTENT_TRASH_LOG } from '@platform/constants/content-trash';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import { MOCK_TRASHED_FILE_URL } from '@platform/testing/content-editor/trash-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';

import { deleteTrashedFiles } from './delete-trashed-files';

vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/blob/delete-blob-best-effort');

describe(deleteTrashedFiles, () => {
  it('deletes each file, logging a failure against the tenant', async () => {
    await deleteTrashedFiles(MOCK_TENANT_ID, [MOCK_TRASHED_FILE_URL]);

    expect(deleteBlobBestEffort).toHaveBeenCalledExactlyOnceWith(
      MOCK_TRASHED_FILE_URL,
      CONTENT_TRASH_LOG.FILE_DELETE_FAILED,
      { tenantId: MOCK_TENANT_ID, fileUrl: MOCK_TRASHED_FILE_URL },
    );
  });
});
