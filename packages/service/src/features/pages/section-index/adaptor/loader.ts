import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { buildLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';

import { sectionIndexPageQuery } from './query';
import { toSectionIndexPage } from './transformer';
import type { TSectionIndexPageDocument, TSectionIndexType } from './types';

const SECTION_INDEX_CACHE: Record<
  TSectionIndexType,
  (tenant: TTenantContentContext) => ReturnType<typeof isr>
> = {
  page_privacyIndex: (tenant) =>
    isr(['page_privacyIndex', 'template_privacyIndex'], tenant),
  page_legalIndex: (tenant) =>
    isr(['page_legalIndex', 'template_legalIndex'], tenant),
};

export async function getSectionIndexPageDocument(
  type: TSectionIndexType,
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TSectionIndexPageDocument>> {
  const raw = await runQuery(sectionIndexPageQuery(type), {
    tenant,
    ...SECTION_INDEX_CACHE[type](tenant),
  });
  if (!raw) return undefined;

  return toSectionIndexPage(raw, buildLocaleQueryParams(tenant).defaultLocale);
}
