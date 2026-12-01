import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { LINK_TARGET_CACHE_TAGS } from '@shinefold/service/shared/cache-tags/link/link-target-cache-tags';

import { postLatestModulePostsQuery } from './posts.query';
import { postLatestModuleQuery } from './query';
import { toPostLatestModule } from './transformer';
import type { TPostLatestModule } from './types';

export async function getPostLatest(
  id: string,
  tenant: TTenantContentContext,
): Promise<TPostLatestModule> {
  const raw = await runQuery(postLatestModuleQuery, {
    parameters: { id },
    tenant,
    ...isr(['modules:postLatest', `module:${id}`], tenant),
  });

  const rawPosts = await runQuery(postLatestModulePostsQuery(raw.limit), {
    tenant,
    ...isr(['posts', 'author', 'topic', ...LINK_TARGET_CACHE_TAGS], tenant),
  });

  return toPostLatestModule(raw, rawPosts);
}
