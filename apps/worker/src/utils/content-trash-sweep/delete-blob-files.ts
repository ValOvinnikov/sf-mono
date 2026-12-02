import { sanitizeLogMessage } from '@shinefold/insight';
import { del } from '@vercel/blob';
import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import { logger } from '@worker/utils/logger/logger';

export async function deleteBlobFiles(
  urls: string[],
  token: string,
): Promise<number> {
  let deleted = 0;
  for (const url of urls) {
    try {
      await del(url, { token });
      deleted += 1;
    } catch (error) {
      logger.error(CONTENT_TRASH_LOG.FILE_DELETE_FAILED, {
        url,
        error: sanitizeLogMessage(error),
      });
    }
  }
  return deleted;
}
