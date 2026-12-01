import { SANITY_CONTENT_REVALIDATE_SECONDS } from '@shinefold/config';
import type { TTenantContentContext } from '@shinefold/service/sanity/query/query';
import { isTenantStoreContext } from '@shinefold/service/store/context/context';
import { env } from '@shinefold/service/utils/env/env';

type TIsrOptions =
  { next: { revalidate: number; tags: string[] } } | { cache: 'no-store' };

function toCacheScope(context: TTenantContentContext): string {
  return isTenantStoreContext(context) ? context.tenantId : context.projectId;
}

/**
 * The tags must cover every document `_type` the query can read, a dereferenced type included, each scoped to the context's cache scope.
 */
export function isr(
  tag: string | string[],
  context: TTenantContentContext,
): TIsrOptions {
  if (
    process.env.NODE_ENV === 'development' &&
    env.SANITY_LIVE_CONTENT === '1'
  ) {
    return { cache: 'no-store' };
  }

  const tags = Array.isArray(tag) ? tag : [tag];

  return {
    next: {
      revalidate: SANITY_CONTENT_REVALIDATE_SECONDS,
      tags: tags.map((t) => `t:${toCacheScope(context)}:${t}`),
    },
  };
}
