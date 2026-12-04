import 'server-only';

import { MEDIA_LOG } from '@platform/constants/media';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import type { TLogContext } from '@shinefold/insight';

export const trackStoredUploadFiles = (logContext: TLogContext) => {
  const urls = new Set<string>();
  const deleteFile = (url: string) =>
    deleteBlobBestEffort(url, MEDIA_LOG.UPLOAD_DELETE_FAILED, logContext);

  const add = (url: string) => {
    urls.add(url);
  };

  const discard = async (url: string) => {
    urls.delete(url);
    await deleteFile(url);
  };

  const deleteAll = async (keptUrl?: string) => {
    await Promise.all(
      [...urls].filter((url) => url !== keptUrl).map(deleteFile),
    );
  };

  return { add, discard, deleteAll };
};
