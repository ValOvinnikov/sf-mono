import 'server-only';

import { getEnabledCapabilities } from '@platform/server/settings-features/get-enabled-capabilities';
import { resolveIsPlatformTenant } from '@platform/server/tenants/resolve-is-platform-tenant';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

export const buildContentModelContext = async (
  tenant: TPlatformTenant,
): Promise<TContentModelContext> => {
  const [enabledCapabilities, canLinkPlatformPlans] = await Promise.all([
    getEnabledCapabilities(tenant),
    resolveIsPlatformTenant(tenant),
  ]);

  return {
    defaultLanguage: tenant.locale,
    liveLanguages: queries.tenants.selectLiveLocalesWithin(
      tenant,
      tenant.entitlements,
    ),
    entitledModulePacks: tenant.entitlements.modulePacks,
    enabledCapabilities,
    canLinkPlatformPlans,
  };
};
