import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { LINK_TARGET_CACHE_TAGS } from '@shinefold/service/shared/cache-tags/link/link-target-cache-tags';

import { footerQuery } from './query';
import { toFooter } from './transformer';
import type { TFooter } from './types';

export async function getFooter(
  tenant: TTenantContentContext,
): Promise<TFooter> {
  const raw = await runQuery(footerQuery, {
    tenant,
    ...isr(['footer', ...LINK_TARGET_CACHE_TAGS], tenant),
  });
  return toFooter(raw);
}
