import type { TPostSummary, TPostTakeaways } from '@shinefold/config/types';

export const toGeneratedPostTakeaways = (
  summary: TPostSummary,
  model: string,
): TPostTakeaways => ({
  _type: 'postTakeaways',
  summary,
  generatedAt: new Date().toISOString(),
  model,
});
