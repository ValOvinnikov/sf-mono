import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import { buildLocaleQueryParams } from '@shinefold/service/shared/localization/locale-query-params/locale-query-params';

import { homePageQuery } from './query';
import { toHomePage } from './transformer';
import type { THomePageDocument } from './types';

export async function getHomePageDocument(
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<THomePageDocument>> {
  const raw = await runQuery(homePageQuery, {
    tenant,
    ...isr(['homePage', 'template_home'], tenant),
  });
  if (!raw) return undefined;

  return toHomePage(raw, buildLocaleQueryParams(tenant).defaultLocale);
}
