'use client';

import type { TTranslationState } from '@platform/constants/content-language';
import {
  contentLanguageTag,
  type TContentLanguages,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type {
  TLocaleBcp47Tag,
  TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TContentLanguageState = TContentLanguages & {
  current: TLocaleIsoCode;
  canUpgrade: boolean;
  pageLanguage?: TLocaleIsoCode;
  versionStates?: Partial<Record<TLocaleIsoCode, TTranslationState>>;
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

export const useContentLanguageTag = (): TMaybeUndefined<TLocaleBcp47Tag> => {
  const state = useContentLanguage();

  return state && contentLanguageTag(state);
};

export const useContentLanguageHref = (href: string): string =>
  withContentLanguageParam(href, useContentLanguageTag());
