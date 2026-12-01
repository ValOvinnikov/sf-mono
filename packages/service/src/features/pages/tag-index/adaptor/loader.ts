import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { buildLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';

import { tagIndexPageQuery } from './query';
import { toTagIndexPage } from './transformer';
import type { TTagIndexPage } from './types';

export async function getIndexPage(
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TTagIndexPage>> {
  const rawPage = await runQuery(tagIndexPageQuery, {
    tenant,
    ...isr(
      ['page_tagIndex', 'template_tagIndex', 'modules:taxonomyList'],
      tenant,
    ),
  });
  if (!rawPage) return undefined;

  return toTagIndexPage(rawPage, buildLocaleQueryParams(tenant).defaultLocale);
}
