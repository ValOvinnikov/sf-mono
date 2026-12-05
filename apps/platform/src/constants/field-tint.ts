import type { TValueOf } from '@shinefold/config/utils';

export const FIELD_TINT = {
  SUGGESTED: 'SUGGESTED',
  WRITING: 'WRITING',
} as const;

export type TFieldTint = TValueOf<typeof FIELD_TINT>;
