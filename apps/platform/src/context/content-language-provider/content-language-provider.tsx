'use client';

import {
  contentLanguageTag,
  type TContentLanguages,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TContentLanguageState = TContentLanguages & {
  current: TLocaleIsoCode;
  canUpgrade: boolean;
};

const ContentLanguageContext =
  createContext<TMaybeUndefined<TContentLanguageState>>(undefined);

type TContentLanguageProviderProps = IWithChildren & {
  value: TContentLanguageState;
};

export const ContentLanguageProvider = ({
  value,
  children,
}: TContentLanguageProviderProps) => (
  <ContentLanguageContext value={value}>{children}</ContentLanguageContext>
);

export const useContentLanguage = (): TMaybeUndefined<TContentLanguageState> =>
  useContext(ContentLanguageContext);

export const useContentLanguageHref = (href: string): string => {
  const state = useContentLanguage();

  return state
    ? withContentLanguageParam(
        href,
        contentLanguageTag(state.current, state.defaultLanguage),
      )
    : href;
};
