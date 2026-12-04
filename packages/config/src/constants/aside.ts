import type { TValueOf } from '@shinefold/config/utils';

export const ASIDE_KIND = {
  WHY_NOT: 'WHY_NOT',
  DIGRESSION: 'DIGRESSION',
  CONTEXT: 'CONTEXT',
  TIP: 'TIP',
  NOTE: 'NOTE',
  WARNING: 'WARNING',
} as const;

export const ASIDE_KIND_FIELD = 'kind';

export const ASIDE_BODY_FIELD = 'body';

export const ASIDE_SUMMARY_WORD_COUNT = 12;

export type TAsideKind = TValueOf<typeof ASIDE_KIND>;
