import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPostTakeaways } from '@shinefold/config/types';
import { buildTestPostTakeaways } from '@shinefold/db/testing/content-documents/post-fixtures';

const takeawaysFaker = createMockFaker(85003);

export const MOCK_SUMMARY_GENERATED_AT = takeawaysFaker.date
  .recent()
  .toISOString();

export const MOCK_SUMMARY_MODEL = takeawaysFaker.lorem.slug();

export const mockGeneratedPostTakeaways = (): TPostTakeaways => ({
  ...buildTestPostTakeaways(),
  generatedAt: MOCK_SUMMARY_GENERATED_AT,
  model: MOCK_SUMMARY_MODEL,
});
