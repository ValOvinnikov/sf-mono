import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useFormatter, useTranslations } from 'next-intl';

import { contentLanguagesVariants } from './content-languages-variants';

export type TContentLanguagesProps = {
  languages: readonly TLocaleIsoCode[];
  missingLanguages?: readonly TLocaleIsoCode[];
};

export const ContentLanguages = ({
  languages,
  missingLanguages = [],
}: TContentLanguagesProps) => {
  const t = useTranslations('contentList');
  const tLanguage = useTranslations('languageNames');
  const format = useFormatter();

  return format.list(
    languages.map((language) =>
      missingLanguages.includes(language) ? (
        <span key={language} className={contentLanguagesVariants()}>
          {t('languageMissing', { language: tLanguage(language) })}
        </span>
      ) : (
        <span key={language}>{tLanguage(language)}</span>
      ),
    ),
    { type: 'unit' },
  );
};
