import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import type { TMaybeNull } from '@shinefold/config/types';
import { expireTrashedContentDocuments } from '@shinefold/db/queries/content-documents';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import { CONTENT_TRASH_LOG } from '@worker/constants/content-trash';
import { env } from '@worker/utils/env/env';
import { logger } from '@worker/utils/logger/logger';

import {
  runContentMediaSweep,
  type TContentMediaSweepResult,
} from './run-content-media-sweep';

export type TContentTrashSweepResult = {
  deleted: number;
  media: TMaybeNull<TContentMediaSweepResult>;
};

export async function runContentTrashSweep(): Promise<TContentTrashSweepResult> {
  const now = new Date();
  const deleted = await expireTrashedContentDocuments(
    daysBefore(now, CONTENT_TRASH_KEPT_DAYS),
  );
  logger.info(CONTENT_TRASH_LOG.SWEPT, { deleted });

  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    logger.warn(CONTENT_TRASH_LOG.BLOB_NOT_CONFIGURED);
    return { deleted, media: null };
  }
  return { deleted, media: await runContentMediaSweep(now, token) };
}
