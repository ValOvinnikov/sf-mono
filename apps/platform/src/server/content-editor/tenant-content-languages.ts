import 'server-only';

import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { queries } from '@shinefold/db';

export const tenantContentLanguages = (tenant: TPlatformTenant) => ({
  defaultLanguage: tenant.locale,
  languages: queries.tenants.selectLiveLocalesWithin(
    tenant,
    tenant.entitlements,
  ),
});
