import { withLocalStorage } from '@platform/utils/local-storage/local-storage';
import type { TMaybeNull } from '@shinefold/config/types';
import { useSyncExternalStore } from 'react';

const sameTabListeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  sameTabListeners.add(onChange);
  window.addEventListener('storage', onChange);

  return () => {
    sameTabListeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
};

const readNothing = (): TMaybeNull<string> => null;

export const useStoredValue = (key: string) => {
  const stored = useSyncExternalStore(
    subscribe,
    () => withLocalStorage(null, (storage) => storage.getItem(key)),
    readNothing,
  );

  const store = (value: string) => {
    withLocalStorage(undefined, (storage) => storage.setItem(key, value));
    sameTabListeners.forEach((onChange) => onChange());
  };

  return [stored, store] as const;
};
