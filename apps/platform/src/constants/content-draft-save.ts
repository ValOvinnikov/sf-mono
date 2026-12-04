import { CONTENT_PERMISSION_REFUSAL } from '@platform/constants/content-permissions';
import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_DRAFT_SAVE_REFUSAL = {
  ARCHIVED: 'ARCHIVED',
  NOT_ALLOWED: 'NOT_ALLOWED',
  NOT_FOUND: 'NOT_FOUND',
  CHANGED_ELSEWHERE: 'CHANGED_ELSEWHERE',
  READ_ONLY: 'READ_ONLY',
  NESTED_GUIDE: 'NESTED_GUIDE',
  OWNER_ONLY: CONTENT_PERMISSION_REFUSAL.OWNER_ONLY,
} as const;

export type TContentDraftSaveRefusal = TValueOf<
  typeof CONTENT_DRAFT_SAVE_REFUSAL
>;

export const CONTENT_DRAFT_SAVE_STATE = {
  SAVED: 'SAVED',
  UNSAVED: 'UNSAVED',
  SAVING: 'SAVING',
  FAILED: 'FAILED',
} as const;

export type TContentDraftSaveState = TValueOf<typeof CONTENT_DRAFT_SAVE_STATE>;

// Long enough that typing a word costs one write, short enough that a closed tab loses under a second of work.
export const CONTENT_DRAFT_SAVE_DELAY_MS = 1000;

export const CONTENT_DRAFT_RETRY_DELAYS_MS = [2000, 5000, 15_000] as const;
