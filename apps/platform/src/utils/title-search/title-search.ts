import { LOCALE_BCP47_TAGS, type TLocaleIsoCode } from '@shinefold/config';

export const matchesTitleSearch = (
  title: string,
  search: string,
  locale: TLocaleIsoCode,
): boolean => {
  const tag = LOCALE_BCP47_TAGS[locale];

  return title.toLocaleLowerCase(tag).includes(search.toLocaleLowerCase(tag));
};
