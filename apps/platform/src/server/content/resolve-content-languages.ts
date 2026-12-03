import 'server-only';

import type { TContentLanguages } from '@platform/utils/content-language-param/content-language-param';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export const resolveContentLanguages = (
  tenant: TPlatformTenant,
): TContentLanguages => ({
  defaultLanguage: tenant.locale,
  offered: [tenant.locale, ...tenant.additionalLocales],
  live: queries.tenants.selectLiveLocalesWithin(tenant, tenant.entitlements),
});
