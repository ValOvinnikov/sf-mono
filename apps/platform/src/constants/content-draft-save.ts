export const CONTENT_DRAFT_SAVE_STATE = {
  SAVED: 'SAVED',
  UNSAVED: 'UNSAVED',
  SAVING: 'SAVING',
  FAILED: 'FAILED',
} as const;

// Long enough that typing a word costs one write, short enough that a closed tab loses under a second of work.
export const CONTENT_DRAFT_SAVE_DELAY_MS = 1000;

export const CONTENT_DRAFT_RETRY_DELAYS_MS = [2000, 5000, 15_000] as const;
