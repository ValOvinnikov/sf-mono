import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { hasLength } from '@shinefold/utils/primitives';

import { postListPageSizeQuery } from './query';
import type { TRawPostListPageSize } from './transformer';

export async function getPostListPageSizes(
  ids: string[],
  tenant: TTenantContentContext,
): Promise<TRawPostListPageSize[]> {
  if (!hasLength(ids)) return [];

  return runQuery(postListPageSizeQuery, {
    parameters: { ids },
    tenant,
    ...isr(['modules:postList'], tenant),
  });
}
