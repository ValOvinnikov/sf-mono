'use client';

import type { TMaybeUndefined, TNullable } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { isNull } from '@shinefold/utils/primitives';
import { createContext, useContext } from 'react';

const SanityImageBaseUrlContext = createContext<TNullable<string>>(null);

export interface ISanityImageBaseUrlProviderProps extends IWithChildren {
  baseUrl: TMaybeUndefined<string>;
}

export const SanityImageBaseUrlProvider = ({
  baseUrl,
  children,
}: ISanityImageBaseUrlProviderProps) => (
  <SanityImageBaseUrlContext.Provider value={baseUrl}>
    {children}
  </SanityImageBaseUrlContext.Provider>
);

export const useSanityImageBaseUrl = (): TMaybeUndefined<string> => {
  const context = useContext(SanityImageBaseUrlContext);
  if (isNull(context)) {
    throw new Error(
      'useSanityImageBaseUrl must be used within a SanityImageBaseUrlProvider',
    );
  }
  return context;
};
