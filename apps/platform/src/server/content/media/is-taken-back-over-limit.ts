import 'server-only';

import { MEDIA_LOG } from '@platform/constants/media';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TReplacedFile } from '@shinefold/db/queries/content-assets/replace-content-asset-file';
import type { TLogContext } from '@shinefold/insight';

// A throw may still have committed the take-back, so `undefined` means unknown and neither file is deleted.
export const isTakenBackOverLimit = async (
  previous: TReplacedFile,
  newUrl: string,
  storageLimitBytes: number,
  logContext: TLogContext,
): Promise<TMaybeUndefined<boolean>> => {
  try {
    return await queries.contentAssets.takeBackReplacedFile(
      previous,
      newUrl,
      storageLimitBytes,
    );
  } catch (error) {
    logger.error(MEDIA_LOG.REPLACE_LIMIT_RECHECK_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    return undefined;
  }
};
