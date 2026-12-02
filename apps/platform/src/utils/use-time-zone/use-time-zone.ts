import { subscribeToNothing } from '@platform/utils/subscribe-to-nothing/subscribe-to-nothing';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useSyncExternalStore } from 'react';

const readTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const readNoTimeZone = () => undefined;

export const useTimeZone = (): TMaybeUndefined<string> =>
  useSyncExternalStore(subscribeToNothing, readTimeZone, readNoTimeZone);
