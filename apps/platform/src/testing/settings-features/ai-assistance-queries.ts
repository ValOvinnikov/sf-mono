import { DEFAULT_AI_ASSISTANCE_MODE } from '@shinefold/db/constants';

export const mockGetAiAssistanceMode = () =>
  vi.fn(async () => DEFAULT_AI_ASSISTANCE_MODE);

export const noAiAssistsQueries = () => ({
  aiAssists: { countAiAssistsThisMonth: vi.fn(async () => 0) },
});
