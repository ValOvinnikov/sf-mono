import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import { service, type TTenantContentContext } from '@shinefold/service';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import type { TSkimPostRequest } from '@web/server/skim/go-live-request/go-live-request';
import { respondEmpty } from '@web/utils/empty-response/empty-response';
import { logger } from '@web/utils/logger/logger';
import type { NextResponse } from 'next/server';

export type TPostPublishedAtRead =
  { refusal: NextResponse } | { publishedAt: TMaybeUndefined<string> };

export const readPostPublishedAt = async (
  { tenantId, postId }: TSkimPostRequest,
  readTenant: TTenantContentContext,
): Promise<TPostPublishedAtRead> => {
  const result = await service.entities.posts.v1.getPostPublishedAt(
    postId,
    readTenant,
  );
  if (!result.ok) {
    logger.error(GENERATE_SKIM_LOG.PUBLISHED_AT_LOOKUP_FAILED, {
      tenantId,
      postId,
      error: result.error,
    });
    return { refusal: respondEmpty(HTTP_STATUS.INTERNAL_SERVER_ERROR) };
  }
  return { publishedAt: result.data };
};
