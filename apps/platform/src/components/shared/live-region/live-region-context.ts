'use client';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

type TAnnounce = (message: string) => void;

export const LiveRegionContext =
  createContext<TMaybeUndefined<TAnnounce>>(undefined);

export const useAnnounce = (): TAnnounce => {
  const announce = useContext(LiveRegionContext);

  if (!announce) {
    throw new Error('useAnnounce must be used within LiveRegionProvider');
  }

  return announce;
};
