import type { TPostAiAssistSetup } from '@platform/components/features/content-editor/post-ai-assist-provider';
import type { TAiTextSuggestions } from '@platform/server/content/request-post-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { MOCK_PLANS_HREF } from '@platform/testing/settings-features/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';

export const mockPostAiAssistSetup = (suggestions: TAiTextSuggestions = {}) =>
  ({
    suggest: vi.fn<TSuggestPostFields>(async () => ({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions,
    })),
    plansHref: MOCK_PLANS_HREF,
  }) satisfies TPostAiAssistSetup;
