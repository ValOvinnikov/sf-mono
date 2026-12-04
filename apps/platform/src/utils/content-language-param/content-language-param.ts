import { CONTENT_LANGUAGE_SEARCH_PARAM } from '@platform/constants/content-language';
import { withHrefSearchParam } from '@platform/utils/href-search-param/href-search-param';
import { firstSearchParam } from '@platform/utils/list-search-param/list-search-param';
import {
  LOCALE_BCP47_TAGS,
  type TLocaleBcp47Tag,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TMaybeNull,
  TMaybeUndefined,
  TSearchParam,
} from '@shinefold/config/types';
import type { TValueOf } from '@shinefold/config/utils';
import { isNull, isOneOf } from '@shinefold/utils/primitives';

export type TContentLanguages = {
  defaultLanguage: TLocaleIsoCode;
  offered: readonly TLocaleIsoCode[];
  live: readonly TLocaleIsoCode[];
};

export type TContentLanguageSearchParams = Partial<
  Record<TValueOf<typeof CONTENT_LANGUAGE_SEARCH_PARAM>, TSearchParam>
>;

export const requestedContentLanguage = (
  param: TSearchParam,
  offered: TContentLanguages['offered'],
): TMaybeUndefined<TLocaleIsoCode> => {
  const tag = firstSearchParam(param);

  return offered.find((language) => LOCALE_BCP47_TAGS[language] === tag);
};

export const contentLanguageTag = ({
  current,
  defaultLanguage,
}: Pick<TContentLanguages, 'defaultLanguage'> & {
  current: TLocaleIsoCode;
}): TMaybeUndefined<TLocaleBcp47Tag> =>
  current === defaultLanguage ? undefined : LOCALE_BCP47_TAGS[current];

export const chosenContentLanguageTag = (
  {
    defaultLanguage,
    pageLanguage,
  }: Pick<TContentLanguages, 'defaultLanguage'> & {
    pageLanguage?: TLocaleIsoCode;
  },
  language: TLocaleIsoCode,
): TMaybeUndefined<TLocaleBcp47Tag> =>
  pageLanguage
    ? LOCALE_BCP47_TAGS[language]
    : contentLanguageTag({ current: language, defaultLanguage });

export const knownContentLanguageTag = (
  param: TMaybeNull<string>,
): TMaybeUndefined<TLocaleBcp47Tag> =>
  !isNull(param) && isOneOf(Object.values(LOCALE_BCP47_TAGS), param)
    ? param
    : undefined;

export const withContentLanguageParam = (
  href: string,
  tag: TMaybeUndefined<TLocaleBcp47Tag>,
): string =>
  withHrefSearchParam(href, CONTENT_LANGUAGE_SEARCH_PARAM.LANGUAGE, tag);
