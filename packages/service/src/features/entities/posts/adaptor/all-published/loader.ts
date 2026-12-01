import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { allPublishedPostsQuery } from './query';
import { toAllPublishedPosts, type TFeedPost } from './transformer';

export async function getAllPublishedPosts(
  tenant: TTenantContentContext,
): Promise<TFeedPost[]> {
  const raw = await runQuery(allPublishedPostsQuery, {
    tenant,
    ...isr(['posts'], tenant),
  });
  return toAllPublishedPosts(raw);
}
