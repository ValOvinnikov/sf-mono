import 'server-only';

import { CONTENT_TRASH_LOG } from '@platform/constants/content-trash';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';

export const deleteTrashedFiles = async (
  tenantId: string,
  fileUrls: readonly string[],
): Promise<void> => {
  await Promise.all(
    fileUrls.map((fileUrl) =>
      deleteBlobBestEffort(fileUrl, CONTENT_TRASH_LOG.FILE_DELETE_FAILED, {
        tenantId,
        fileUrl,
      }),
    ),
  );
};
