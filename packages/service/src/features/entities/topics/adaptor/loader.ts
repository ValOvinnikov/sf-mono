import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { topicsQuery } from './query';
import { toTopics } from './transformer';
import type { TTopicsList } from './types';

/** Every topic with its title/slug/description and published-post count, alphabetical by title. */
export async function getTopics(
  tenant: TTenantContentContext,
): Promise<TTopicsList> {
  const raw = await runQuery(topicsQuery, {
    tenant,
    ...isr(['topics', 'posts'], tenant),
  });
  return toTopics(raw);
}
