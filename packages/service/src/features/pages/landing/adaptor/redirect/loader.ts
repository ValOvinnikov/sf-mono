import type { TMaybeUndefined } from '@shinefold/config';
import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { redirectsQuery } from './query';
import { toLandingRedirect } from './transformer';
import type { TLandingRedirect } from './types';

export async function getRedirect(
  segments: string[],
  tenant: TTenantContentContext,
): Promise<TMaybeUndefined<TLandingRedirect>> {
  const redirects = await runQuery(redirectsQuery, {
    tenant,
    ...isr('redirect', tenant),
  });

  return toLandingRedirect(redirects, `/${segments.join('/')}`);
}
