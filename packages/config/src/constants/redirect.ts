import type { TValueOf } from '@shinefold/config/utils';

export const REDIRECT_STATUS = {
  PERMANENT: 'PERMANENT',
  TEMPORARY: 'TEMPORARY',
} as const;

export type TRedirectStatus = TValueOf<typeof REDIRECT_STATUS>;

export const REDIRECT_CHAIN_CASE = {
  DUPLICATE: 'DUPLICATE',
  SENT_HERE: 'SENT_HERE',
  LOOP: 'LOOP',
} as const;

export type TRedirectChainCase = TValueOf<typeof REDIRECT_CHAIN_CASE>;
