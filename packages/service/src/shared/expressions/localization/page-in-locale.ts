// groqd's typed filterBy has no coalesce, and a page with no language is the default language's.
export const PAGE_IN_LOCALE_FILTER =
  'coalesce(language, $defaultLocale) == $locale';
