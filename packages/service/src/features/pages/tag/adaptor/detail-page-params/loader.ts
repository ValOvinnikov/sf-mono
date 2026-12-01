import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';
import type { TPageQueryPageParams } from '@shinefold/service/shared/types/page/page-query-page-params';

import { tagParamsQuery } from './query';

export async function getTagParams(
  tenant: TTenantContentContext,
  locales: TPageQueryPageParams['locales'],
): Promise<{ slug: string; language: TLocaleIsoCode }[]> {
  return runQuery(tagParamsQuery, {
    parameters: { locales },
    tenant,
    ...isr('page_tag', tenant),
  });
}
