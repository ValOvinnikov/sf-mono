import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { publishedPostBodyQuery } from './query';
import type { TPostBody } from './types';

// Bypasses the cache on purpose: it runs right after a publish webhook and must never read stale.
export async function getPublishedPostBody(
  postId: string,
  tenant: TTenantContentContext,
): Promise<TPostBody> {
  const raw = await runQuery(publishedPostBodyQuery, {
    parameters: { id: postId },
    tenant,
  });

  return raw.body;
}
