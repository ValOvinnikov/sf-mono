import { subscribeToNothing } from '@platform/utils/subscribe-to-nothing/subscribe-to-nothing';
import { useSyncExternalStore } from 'react';

export const useIsHydrated = () =>
  useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
