import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';

import { tagPageQuery } from './query';
import { toTagDetailPage } from './transformer';
import type { TTagDetailPageDocument } from './types';

export async function getTagPageDocument(
  slug: string,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TTagDetailPageDocument>> {
  const rawPage = await runQuery(tagPageQuery, {
    parameters: { slug },
    tenant,
    ...isr(['page_tag', 'template_tag', 'tag'], tenant),
  });
  if (!rawPage) return undefined;

  return toTagDetailPage(rawPage, isDraftRead(tenant));
}
