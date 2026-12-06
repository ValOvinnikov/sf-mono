import type { TPostAiAssistSetup } from '@platform/components/features/content-editor/post-ai-assist-provider';
import type { TAiSuggestions } from '@platform/server/content/ai-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { MOCK_PLANS_HREF } from '@platform/testing/settings-features/fixtures';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { ACTION_OUTCOME } from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';

export const mockPostAiAssistSetup = (
  suggestions: TAiSuggestions = {},
  terms: TReferenceCandidate[] = [],
) =>
  ({
    suggest: vi.fn<TSuggestPostFields>(async () => ({
      outcome: ACTION_OUTCOME.SUCCESS,
      suggestions,
      terms,
    })),
    plansHref: MOCK_PLANS_HREF,
  }) satisfies TPostAiAssistSetup;

export const mockFailingPostAiAssistSetup = () => {
  const aiAssist = mockPostAiAssistSetup();
  aiAssist.suggest.mockResolvedValue(toOutcome(ACTION_OUTCOME.SERVER_ERROR));
  return aiAssist;
};

export const MOCK_BOARD_TOPIC = mockReferenceCandidate({
  type: 'blog_topic',
  title: 'Product',
});
