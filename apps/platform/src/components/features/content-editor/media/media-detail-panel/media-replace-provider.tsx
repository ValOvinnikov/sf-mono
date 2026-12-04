'use client';

import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

import {
  useMediaReplace,
  type TUseMediaReplaceOptions,
} from './use-media-replace';

type TMediaReplace = ReturnType<typeof useMediaReplace>;

const MediaReplaceContext =
  createContext<TMaybeUndefined<TMediaReplace>>(undefined);

export type TMediaReplaceProviderProps = IWithChildren &
  TUseMediaReplaceOptions;

export const MediaReplaceProvider = ({
  children,
  ...options
}: TMediaReplaceProviderProps) => (
  <MediaReplaceContext.Provider value={useMediaReplace(options)}>
    {children}
  </MediaReplaceContext.Provider>
);

export const useMediaReplaceContext = (): TMediaReplace => {
  const context = useContext(MediaReplaceContext);
  if (!context) {
    throw new Error(
      'useMediaReplaceContext must be used within a MediaReplaceProvider',
    );
  }
  return context;
};
