import { POST_SUMMARY_REFUSAL } from '@platform/constants/post-summary';
import type { TValueOf } from '@shinefold/config/utils';

export const AI_ASSIST_COUNT_TEST_ID = 'ai-assist-count';

export const AI_USED_UP_TEST_ID = 'ai-used-up';

export const SEO_AI_FOOTER_TEST_ID = 'seo-ai-footer';

export const AI_IMAGE_ALT_CAPTION_TEST_ID = 'ai-image-alt-caption';
export const AI_PUBLISH_FILL_TEST_ID = 'ai-publish-fill';

export const AI_REVIEW_NOTICE_TEST_ID = 'ai-review-notice';

export const AI_SUGGEST_PATH = '/api/generate-skim/suggest';

export const AI_SUGGEST_REFUSAL = {
  NOT_FOUND: POST_SUMMARY_REFUSAL.NOT_FOUND,
  ARCHIVED: POST_SUMMARY_REFUSAL.ARCHIVED,
  OWNER_ONLY: POST_SUMMARY_REFUSAL.OWNER_ONLY,
  ALLOWANCE_USED: POST_SUMMARY_REFUSAL.ALLOWANCE_USED,
  AI_OFF: POST_SUMMARY_REFUSAL.AI_OFF,
} as const;

export type TAiSuggestRefusal = TValueOf<typeof AI_SUGGEST_REFUSAL>;

export const AI_SUGGEST_LOG = {
  SKIPPED: 'ai_suggest.skipped',
  FAILED: 'ai_suggest.failed',
} as const;

export const AI_SUGGEST_PLACEMENT = {
  HEADER: 'HEADER',
  ROW: 'ROW',
  CAPTION: 'CAPTION',
} as const;

export type TAiSuggestPlacement = TValueOf<typeof AI_SUGGEST_PLACEMENT>;
