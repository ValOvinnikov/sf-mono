import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import type { TSkimTenantRequest } from '@web/server/skim/go-live-request/go-live-request';
import type { TSkimRefusal } from '@web/server/skim/skim-write-gate/skim-write-gate';
import { logger } from '@web/utils/logger/logger';

export const readPostOrRefusal = async <TPost>(
  read: () => Promise<TMaybeUndefined<TPost>>,
  failedEvent: string,
  { tenantId, postId, assetId }: TSkimTenantRequest & { assetId?: string },
  subject = 'post',
): Promise<TResult<TPost, TSkimRefusal>> => {
  try {
    const post = await read();
    if (post) return okResult(post);
    return errorResult({
      message: `The ${subject} was not found.`,
      status: HTTP_STATUS.NOT_FOUND,
    });
  } catch (error) {
    logger.error(failedEvent, { tenantId, postId, assetId, error });
    return errorResult({
      message: `Failed to read the ${subject}.`,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    });
  }
};
