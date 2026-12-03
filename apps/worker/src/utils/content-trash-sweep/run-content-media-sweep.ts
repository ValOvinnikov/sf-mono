import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { expireTrashedContentAssets } from '@shinefold/db/queries/content-assets';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import {
  CONTENT_TRASH_LOG,
  UNRECORDED_UPLOAD_KEPT_DAYS,
} from '@worker/constants/content-trash';
import { logger } from '@worker/utils/logger/logger';

import { deleteBlobFiles } from './delete-blob-files';
import { listUnrecordedUploads } from './list-unrecorded-uploads';

export type TContentMediaSweepResult = {
  imagesExpired: number;
  unrecordedFilesDeleted: number;
};

export async function runContentMediaSweep(
  now: Date,
  token: string,
): Promise<TContentMediaSweepResult> {
  const expiredUrls = await expireTrashedContentAssets(
    daysBefore(now, CONTENT_TRASH_KEPT_DAYS),
  );
  const imagesExpired = expiredUrls.length;
  logger.info(CONTENT_TRASH_LOG.IMAGES_EXPIRED, {
    expired: imagesExpired,
    filesDeleted: await deleteBlobFiles(expiredUrls, token),
  });

  const unrecordedUrls = await listUnrecordedUploads(
    daysBefore(now, UNRECORDED_UPLOAD_KEPT_DAYS),
    token,
  );
  const unrecordedFilesDeleted = await deleteBlobFiles(unrecordedUrls, token);
  logger.info(CONTENT_TRASH_LOG.UNRECORDED_FILES_DELETED, {
    found: unrecordedUrls.length,
    deleted: unrecordedFilesDeleted,
  });

  return { imagesExpired, unrecordedFilesDeleted };
}
