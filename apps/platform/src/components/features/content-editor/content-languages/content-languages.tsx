import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useFormatter, useTranslations } from 'next-intl';

export type TContentLanguagesProps = {
  languages: readonly TLocaleIsoCode[];
};

export const ContentLanguages = ({ languages }: TContentLanguagesProps) => {
  const tLanguage = useTranslations('languageNames');
  const format = useFormatter();

  return format.list(
    languages.map((language) => tLanguage(language)),
    { type: 'unit' },
  );
};
