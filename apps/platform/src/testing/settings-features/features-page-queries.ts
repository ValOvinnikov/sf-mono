import { DEFAULT_AI_ASSISTANCE_MODE } from '@shinefold/db/constants';
import type { countAiAssistsThisMonth } from '@shinefold/db/queries/ai-assists';
import type {
  getAiAssistanceMode,
  getSettingsFeaturesAndPreset,
} from '@shinefold/db/queries/settings-features';
import type { getStoredTenantAnalytics } from '@shinefold/db/queries/tenant-analytics';

export const featuresPageQueries = () => ({
  settingsFeatures: {
    getSettingsFeaturesAndPreset: vi.fn<typeof getSettingsFeaturesAndPreset>(),
    getAiAssistanceMode: vi.fn<typeof getAiAssistanceMode>(
      async () => DEFAULT_AI_ASSISTANCE_MODE,
    ),
  },
  tenantAnalytics: {
    getStoredTenantAnalytics: vi.fn<typeof getStoredTenantAnalytics>(
      async () => undefined,
    ),
  },
  aiAssists: {
    countAiAssistsThisMonth: vi.fn<typeof countAiAssistsThisMonth>(
      async () => 0,
    ),
  },
});
