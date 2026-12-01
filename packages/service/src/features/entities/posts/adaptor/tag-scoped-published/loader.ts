import {
  toAllPublishedPosts,
  type TFeedPost,
} from '@shinefold/service/features/entities/posts/adaptor/all-published/transformer';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { tagScopedPublishedPostsQuery } from './query';

export async function getPublishedPostsByTag(
  tagId: string,
  tenant: TTenantContentContext,
): Promise<TFeedPost[]> {
  const raw = await runQuery(tagScopedPublishedPostsQuery, {
    parameters: { tagId },
    tenant,
    ...isr(['posts'], tenant),
  });
  return toAllPublishedPosts(raw);
}
