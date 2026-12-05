import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';

import { topicPageQuery } from './query';
import { toTopicDetailPage } from './transformer';
import type { TTopicDetailPageDocument } from './types';

export async function getTopicPageDocument(
  slug: string,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TTopicDetailPageDocument>> {
  const rawPage = await runQuery(topicPageQuery, {
    parameters: { slug },
    tenant,
    ...isr(['page_topic', 'template_topic', 'topic'], tenant),
  });
  if (!rawPage) return undefined;

  return toTopicDetailPage(rawPage, isDraftRead(tenant));
}
