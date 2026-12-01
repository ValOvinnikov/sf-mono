import { isr } from '@shinefold/service/sanity/query/isr';
import {
  runQuery,
  type TTenantContentContext,
} from '@shinefold/service/sanity/query/query';

import { siteSettingsQuery } from './query';
import { toSiteSettings } from './transformer';
import type { TSiteSettings } from './types';

export async function getSiteSettings(
  tenant: TTenantContentContext,
): Promise<TSiteSettings> {
  const raw = await runQuery(siteSettingsQuery, {
    tenant,
    ...isr('site-settings', tenant),
  });
  return toSiteSettings(raw);
}
