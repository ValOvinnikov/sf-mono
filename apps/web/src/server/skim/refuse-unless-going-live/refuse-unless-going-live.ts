import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service';
import { RETRY_AFTER_HEADER } from '@web/constants/http';
import { MS_PER_SECOND } from '@web/constants/time';
import type { TGoLiveRequest } from '@web/server/skim/go-live-request/go-live-request';
import { readPostPublishedAt } from '@web/server/skim/read-post-published-at/read-post-published-at';
import { respondEmpty } from '@web/utils/empty-response/empty-response';
import type { NextResponse } from 'next/server';

export const refuseUnlessGoingLive = async (
  { tenantId, postId, publishedAt }: TGoLiveRequest,
  readTenant: TTenantContentContext,
): Promise<TMaybeUndefined<NextResponse>> => {
  const read = await readPostPublishedAt({ tenantId, postId }, readTenant);
  if ('refusal' in read) return read.refusal;
  const { publishedAt: currentPublishedAt } = read;
  const goLiveMs = Date.parse(publishedAt);
  if (!currentPublishedAt || Date.parse(currentPublishedAt) !== goLiveMs) {
    return respondEmpty(HTTP_STATUS.NO_CONTENT);
  }
  const msUntilGoLive = goLiveMs - Date.now();
  // A non-2xx makes the worker retry, so a run that wakes just before the date still generates.
  if (msUntilGoLive > 0) {
    const retryAfterSeconds = Math.ceil(msUntilGoLive / MS_PER_SECOND);
    return respondEmpty(HTTP_STATUS.TOO_EARLY, {
      [RETRY_AFTER_HEADER]: String(retryAfterSeconds),
    });
  }
  return undefined;
};
