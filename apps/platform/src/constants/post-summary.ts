import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import type { TValueOf } from '@shinefold/config/utils';

export const POST_PUBLICATION = {
  UNPUBLISHED: 'UNPUBLISHED',
  SCHEDULED: 'SCHEDULED',
  LIVE: 'LIVE',
} as const;

export type TPostPublication = TValueOf<typeof POST_PUBLICATION>;

export const POST_SUMMARY_STATE = {
  BEFORE_FIRST_PUBLISH: 'BEFORE_FIRST_PUBLISH',
  WAITING_TO_GO_LIVE: 'WAITING_TO_GO_LIVE',
  WRITING: 'WRITING',
  TO_REVIEW: 'TO_REVIEW',
  HAS_SUMMARY: 'HAS_SUMMARY',
  NO_SUMMARY: 'NO_SUMMARY',
} as const;

export type TPostSummaryState = TValueOf<typeof POST_SUMMARY_STATE>;

export const POST_SUMMARY_POLL = {
  intervalMs: 10_000,
  maxTicks: 6,
} as const;

export const POST_SUMMARY_LOG = {
  READ_FAILED: 'post_summary.read_failed',
  SAVE_FAILED: 'post_summary.save_failed',
  SAVE_REFUSED: 'post_summary.save_refused',
} as const;

export const POST_SUMMARY_REGENERATE_PATH = '/api/generate-skim/regenerate';

export const POST_SUMMARY_REFUSAL = {
  ...CONTENT_DOCUMENT_REFUSAL,
  NOT_LIVE: 'NOT_LIVE',
  ALLOWANCE_USED: 'ALLOWANCE_USED',
  AI_OFF: 'AI_OFF',
} as const;

export type TPostSummaryRefusal = TValueOf<typeof POST_SUMMARY_REFUSAL>;
