import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { LINK_TARGET_CACHE_TAGS } from '@shinefold/service/shared/cache-tags/link/link-target-cache-tags';

import { contentModuleQuery } from './query';
import { toContentModule } from './transformer';
import type { TContentModule } from './types';

export async function getContent(
  id: string,
  tenant: TTenantContentContext,
): Promise<TContentModule> {
  const raw = await runQuery(contentModuleQuery, {
    parameters: { id },
    tenant,
    ...isr(
      ['modules:content', `module:${id}`, ...LINK_TARGET_CACHE_TAGS],
      tenant,
    ),
  });

  return toContentModule(raw);
}
