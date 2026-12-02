'use client';

import type { TMaybeUndefined } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { isUndefined } from '@shinefold/utils/primitives';
import { createContext, useContext, useMemo } from 'react';

interface ISanityImageBaseUrlContextValue {
  baseUrl: TMaybeUndefined<string>;
}

const SanityImageBaseUrlContext =
  createContext<TMaybeUndefined<ISanityImageBaseUrlContextValue>>(undefined);

export interface ISanityImageBaseUrlProviderProps extends IWithChildren {
  baseUrl: TMaybeUndefined<string>;
}

export const SanityImageBaseUrlProvider = ({
  baseUrl,
  children,
}: ISanityImageBaseUrlProviderProps) => {
  const value = useMemo(() => ({ baseUrl }), [baseUrl]);

  return (
    <SanityImageBaseUrlContext.Provider value={value}>
      {children}
    </SanityImageBaseUrlContext.Provider>
  );
};

export const useSanityImageBaseUrl = (): TMaybeUndefined<string> => {
  const context = useContext(SanityImageBaseUrlContext);
  if (isUndefined(context)) {
    throw new Error(
      'useSanityImageBaseUrl must be used within a SanityImageBaseUrlProvider',
    );
  }
  return context.baseUrl;
};
