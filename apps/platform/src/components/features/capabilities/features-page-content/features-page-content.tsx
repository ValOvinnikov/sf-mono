import { FeaturesSettings } from '@platform/components/features/capabilities/features-settings';
import { getSettingsFeaturesOrDefaults } from '@platform/server/settings-features/settings-features-or-defaults';
import {
  toAnalyticsDraft,
  withConsentBannerForGoogleAnalytics,
} from '@platform/utils/analytics-draft/analytics-draft';
import { env } from '@platform/utils/env/env';
import { toGrantTarget } from '@platform/utils/grant-target/grant-target';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { toPricingPageUrl } from '@platform/utils/pricing-page-url/pricing-page-url';
import {
  clampToEntitlement,
  withComingSoonOff,
} from '@platform/utils/settings-features-fields/settings-features-fields';
import { queries } from '@shinefold/db';

export type TFeaturesPageContentProps = {
  tenant: TPlatformTenant;
  canGrantEntitlements?: boolean;
};

export const FeaturesPageContent = async ({
  tenant,
  canGrantEntitlements = false,
}: TFeaturesPageContentProps) => {
  const { id, entitlements, grantedEntitlements, archivedAt } = tenant;
  const entitledCapabilities = entitlements.capabilities;
  const [{ values, savedAt }, storedAnalytics, aiAssistanceMode, assistsUsed] =
    await Promise.all([
      getSettingsFeaturesOrDefaults(id),
      queries.tenantAnalytics.getStoredTenantAnalytics(id),
      queries.settingsFeatures.getAiAssistanceMode(id),
      queries.aiAssists.countAiAssistsThisMonth(id),
    ]);
  const storedValues = {
    ...withComingSoonOff(clampToEntitlement(values, entitledCapabilities)),
    ...toAnalyticsDraft(storedAnalytics),
    aiAssistanceMode,
  };
  const initialValues = entitlements.hasOwnAnalytics
    ? withConsentBannerForGoogleAnalytics(storedValues)
    : storedValues;

  return (
    <FeaturesSettings
      tenantId={id}
      entitlements={entitlements}
      grants={{
        target: toGrantTarget(tenant, canGrantEntitlements),
        granted: grantedEntitlements.capabilities,
      }}
      aiAssistance={{
        assists: {
          used: assistsUsed,
          allowance: entitlements.aiAssistsPerMonth,
        },
        plansHref: toPricingPageUrl({
          marketingSiteUrl: env.MARKETING_SITE_URL,
          rootDomain: env.TENANT_ROOT_DOMAIN,
        }),
      }}
      initialValues={initialValues}
      savedAt={savedAt}
      archivedAt={archivedAt}
    />
  );
};
