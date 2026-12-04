import type { TValueOf } from '@shinefold/config/utils';

export const MEDIA_USAGE = {
  ALL: 'ALL',
  USED: 'USED',
  UNUSED: 'UNUSED',
} as const;

export type TMediaUsage = TValueOf<typeof MEDIA_USAGE>;
