import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { LINK_TARGET_CACHE_TAGS } from '@shinefold/service/shared/cache-tags/link/link-target-cache-tags';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';

import { postPageQuery } from './query';
import { toPostDetail } from './transformer';
import type { TPostDetail } from './types';

export async function getPost(
  slug: string,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TPostDetail>> {
  const raw = await runQuery(postPageQuery, {
    parameters: {
      slug,
      isDraftPreview: isDraftRead(tenant),
    },
    tenant,
    ...isr(
      [
        'page_post',
        'template_post',
        'author',
        'topic',
        'tag',
        ...LINK_TARGET_CACHE_TAGS,
      ],
      tenant,
    ),
  });
  if (!raw) return undefined;

  return toPostDetail(raw);
}
