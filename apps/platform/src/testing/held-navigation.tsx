import type { TMaybeUndefined } from '@shinefold/config';
import { act, use, useState } from 'react';
import type { Mock } from 'vitest';

export const holdNavigation = (navigation: Mock) => {
  const arrival = Promise.withResolvers<void>();
  let hold: TMaybeUndefined<() => void>;

  const NavigationGate = () => {
    const [held, setHeld] = useState<TMaybeUndefined<Promise<void>>>();
    hold = () => setHeld(arrival.promise);
    if (held) use(held);
    return null;
  };

  navigation.mockImplementation(() => hold?.());

  return {
    NavigationGate,
    arrive: () =>
      act(async () => {
        arrival.resolve();
      }),
  };
};
