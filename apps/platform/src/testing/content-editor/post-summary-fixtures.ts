import { POST_PUBLICATION } from '@platform/constants/post-summary';
import type { TPostSummaryRead } from '@platform/server/content/load-post-summary';
import type { TReadPostSummary } from '@platform/server/content/read-post-summary-action';
import type { TSavePostSummary } from '@platform/server/content/save-post-summary-result';
import type { TWritePostSummaryAgain } from '@platform/server/content/write-post-summary-again-action';
import { savedAtNextRevision } from '@platform/testing/content-editor/action-fixtures';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPostSummary } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { times } from 'remeda';

const summaryFaker = createMockFaker(8500);

export const MOCK_SUMMARY_ALLOWANCE = { left: 17, total: 20 };

export const mockPostSummaryRead = (
  overrides: Partial<TPostSummaryRead> = {},
): TPostSummaryRead => ({
  summary: [],
  wordCount: 0,
  isToReview: false,
  publication: POST_PUBLICATION.UNPUBLISHED,
  allowance: MOCK_SUMMARY_ALLOWANCE,
  isAiOff: false,
  isAiAutomatic: false,
  ...overrides,
});

export const mockPostSummarySetup = (loaded = mockPostSummaryRead()) => ({
  loaded,
  read: vi.fn<TReadPostSummary>(async () => loaded),
  save: vi.fn<TSavePostSummary>(savedAtNextRevision),
  writeAgain: vi.fn<TWritePostSummaryAgain>(async () =>
    toOutcome(ACTION_OUTCOME.SUCCESS),
  ),
});

export const mockSummaryOverWordLimit = (): TPostSummary =>
  [
    mockTextBlock({
      text: summaryFaker.lorem.words(POST_SUMMARY_MAX_WORDS + 1),
    }),
  ] as TPostSummary;

export const mockSummaryOverBlockLimit = (): TPostSummary =>
  times(POST_SUMMARY_MAX_BLOCKS + 1, () => mockTextBlock()) as TPostSummary;
