import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service';
import type { TSkimPostRequest } from '@web/server/skim/go-live-request/go-live-request';
import { readPostPublishedAt } from '@web/server/skim/read-post-published-at/read-post-published-at';
import { respondEmpty } from '@web/utils/empty-response/empty-response';
import type { NextResponse } from 'next/server';

export const refuseUnlessPublished = async (
  request: TSkimPostRequest,
  readTenant: TTenantContentContext,
): Promise<TMaybeUndefined<NextResponse>> => {
  const read = await readPostPublishedAt(request, readTenant);
  if ('refusal' in read) return read.refusal;
  const { publishedAt } = read;
  if (!publishedAt || Date.parse(publishedAt) > Date.now()) {
    return respondEmpty(HTTP_STATUS.CONFLICT);
  }
  return undefined;
};
