import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { tagsQuery } from './query';
import { toTags } from './transformer';
import type { TTagsList } from './types';

/** Every tag with its title/slug and published-post count, alphabetical by title. */
export async function getTags(
  tenant: TTenantContentContext,
): Promise<TTagsList> {
  const raw = await runQuery(tagsQuery, {
    tenant,
    ...isr(['tags', 'posts'], tenant),
  });
  return toTags(raw);
}
