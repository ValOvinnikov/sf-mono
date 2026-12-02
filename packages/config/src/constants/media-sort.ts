import type { TValueOf } from '@shinefold/config/utils';

export const MEDIA_SORT = {
  NEWEST: 'NEWEST',
  OLDEST: 'OLDEST',
  NAME: 'NAME',
  LARGEST: 'LARGEST',
} as const;

export type TMediaSort = TValueOf<typeof MEDIA_SORT>;
