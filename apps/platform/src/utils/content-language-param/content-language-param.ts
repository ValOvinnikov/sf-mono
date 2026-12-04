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

export const readContentLanguageParam = (
  param: TSearchParam,
  { defaultLanguage, offered }: Omit<TContentLanguages, 'live'>,
): TLocaleIsoCode => {
  const tag = firstSearchParam(param);

  return (
    offered.find((language) => LOCALE_BCP47_TAGS[language] === tag) ??
    defaultLanguage
  );
};

export const contentLanguageTag = ({
  current,
  defaultLanguage,
}: Pick<TContentLanguages, 'defaultLanguage'> & {
  current: TLocaleIsoCode;
}): TMaybeUndefined<TLocaleBcp47Tag> =>
  current === defaultLanguage ? undefined : LOCALE_BCP47_TAGS[current];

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
