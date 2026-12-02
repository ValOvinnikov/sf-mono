'use client';

import type { IWithChildren } from '@shinefold/config/react';
import { createContext, useContext } from 'react';

const SanityInviteContext = createContext(true);

type TSanityInviteProviderProps = IWithChildren & {
  hasSanityInvite: boolean;
};

export const SanityInviteProvider = ({
  hasSanityInvite,
  children,
}: TSanityInviteProviderProps) => (
  <SanityInviteContext.Provider value={hasSanityInvite}>
    {children}
  </SanityInviteContext.Provider>
);

export const useHasSanityInvite = (): boolean =>
  useContext(SanityInviteContext);
