import { AI_ASSISTANCE_MODE } from '@shinefold/config/constants';
import type { claimAiAssists } from '@shinefold/db/queries/ai-assists/claim-ai-assists';
import type { releaseAiAssists } from '@shinefold/db/queries/ai-assists/release-ai-assists';
import type { getAiAssistanceMode } from '@shinefold/db/queries/settings-features/get-ai-assistance-mode';

export const queries = {
  settingsFeatures: {
    getAiAssistanceMode: vi.fn<typeof getAiAssistanceMode>(
      async () => AI_ASSISTANCE_MODE.ON_REQUEST,
    ),
  },
  aiAssists: {
    claimAiAssists: vi.fn<typeof claimAiAssists>(),
    releaseAiAssists: vi.fn<typeof releaseAiAssists>(),
  },
};
