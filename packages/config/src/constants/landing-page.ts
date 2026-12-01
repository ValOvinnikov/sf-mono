import type { TValueOf } from '@shinefold/config/utils';

// Counts the page itself: 3 allows `/a/b/c`.
export const LANDING_PAGE_MAX_DEPTH = 3;

export const LANDING_PARENT_CASE = {
  CYCLE: 'CYCLE',
  LANGUAGE: 'LANGUAGE',
  DEPTH: 'DEPTH',
} as const;

export type TLandingParentCase = TValueOf<typeof LANDING_PARENT_CASE>;
