import { MOCK_MARKETING_SITE_URL } from '@platform/testing/tenants/tenant-identity';
import {
  toAnalyticsDraft,
  type TFeaturesFormValues,
} from '@platform/utils/analytics-draft/analytics-draft';
import type { TSettingsFeaturesValues } from '@platform/utils/settings-features-fields/settings-features-fields';
import { pricingPageUrl } from '@shinefold/config';
import { DEFAULT_AI_ASSISTANCE_MODE } from '@shinefold/db/constants';
import type { TSettingsFeaturesAndPreset } from '@shinefold/db/queries/settings-features';

export const mockSettingsFeaturesValues = (
  overrides: Partial<TSettingsFeaturesValues> = {},
): TSettingsFeaturesValues => ({
  readerAccountsEnabled: false,
  commentsEnabled: false,
  ratingsEnabled: false,
  bookmarksEnabled: false,
  newsletterEnabled: false,
  analyticsEnabled: false,
  consentBannerEnabled: false,
  contactFormEnabled: false,
  ...overrides,
});

export const mockFeaturesFormValues = (
  overrides: Partial<TFeaturesFormValues> = {},
): TFeaturesFormValues => ({
  ...mockSettingsFeaturesValues(),
  ...toAnalyticsDraft(undefined),
  aiAssistanceMode: DEFAULT_AI_ASSISTANCE_MODE,
  ...overrides,
});

export const mockAllOnSettingsFeaturesValues = (): TSettingsFeaturesValues => ({
  readerAccountsEnabled: true,
  commentsEnabled: true,
  ratingsEnabled: true,
  bookmarksEnabled: true,
  newsletterEnabled: true,
  analyticsEnabled: true,
  consentBannerEnabled: true,
  contactFormEnabled: true,
});

export const mockUnsavedSettingsFeaturesAndPreset =
  (): TSettingsFeaturesAndPreset => ({
    features: undefined,
    updatedAt: undefined,
    preset: undefined,
  });

export const MOCK_AI_ASSISTS_USED = 17;

export const MOCK_AI_ASSISTS_ALLOWANCE = 200;

export const MOCK_PLANS_HREF = pricingPageUrl(MOCK_MARKETING_SITE_URL);

export const mockAiAssistance = () => ({
  assists: {
    used: MOCK_AI_ASSISTS_USED,
    allowance: MOCK_AI_ASSISTS_ALLOWANCE,
  },
  plansHref: MOCK_PLANS_HREF,
});
