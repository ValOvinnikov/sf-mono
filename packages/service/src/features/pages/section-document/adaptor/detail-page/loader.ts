import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { LINK_TARGET_CACHE_TAGS } from '@shinefold/service/shared/cache-tags/link/link-target-cache-tags';
import { isDraftRead } from '@shinefold/service/shared/perspective/is-draft-read/is-draft-read';
import type { TSectionDocumentType } from '@shinefold/service/shared/types/page/section-document-type';

import { sectionDocumentPageQuery } from './query';
import { toSectionDocumentDetail } from './transformer';
import type { TSectionDocumentDetail } from './types';

export async function getSectionDocument(
  type: TSectionDocumentType,
  slug: string,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TSectionDocumentDetail>> {
  const raw = await runQuery(sectionDocumentPageQuery, {
    parameters: { type, slug },
    tenant,
    ...isr(['topic', ...LINK_TARGET_CACHE_TAGS], tenant),
  });
  if (!raw) return undefined;

  return toSectionDocumentDetail(raw, isDraftRead(tenant));
}
