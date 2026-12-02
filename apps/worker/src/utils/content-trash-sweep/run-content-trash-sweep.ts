import { expireTrashedContentDocuments } from '@shinefold/db/queries/content-documents';
import { daysBefore } from '@shinefold/db/utils/day-offset/day-offset';
import {
  CONTENT_TRASH_KEPT_DAYS,
  CONTENT_TRASH_LOG,
} from '@worker/constants/content-trash';
import { logger } from '@worker/utils/logger/logger';

export type TContentTrashSweepResult = {
  deleted: number;
};

export async function runContentTrashSweep(): Promise<TContentTrashSweepResult> {
  const deleted = await expireTrashedContentDocuments(
    daysBefore(new Date(), CONTENT_TRASH_KEPT_DAYS),
  );
  logger.info(CONTENT_TRASH_LOG.SWEPT, { deleted });
  return { deleted };
}
