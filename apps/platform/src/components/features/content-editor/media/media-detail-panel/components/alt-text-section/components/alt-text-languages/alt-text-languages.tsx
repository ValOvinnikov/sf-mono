import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { LOCALE_BCP47_TAGS, SIZE } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPartialByLocale } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, type ReactNode } from 'react';

import { altTextLanguagesVariants } from './alt-text-languages-variants';

export type TAltTextLanguagesProps = {
  languages: readonly TLocaleIsoCode[];
  texts: TPartialByLocale<string>;
  selected: TLocaleIsoCode;
  onSelect: (language: TLocaleIsoCode) => void;
};

export const AltTextLanguages = ({
  languages,
  texts,
  selected,
  onSelect,
}: TAltTextLanguagesProps) => {
  const t = useTranslations('contentEditor.altText');
  const tLanguage = useTranslations('languageNames');
  const previewIdPrefix = useId();
  const { root, preview } = altTextLanguagesVariants();

  const describe = (language: TLocaleIsoCode): ReactNode => {
    const name = tLanguage(language);
    const text = texts[language];
    if (!text) return t('notTranslated', { language: name });

    return t.rich('translated', {
      language: name,
      text,
      preview: (chunks) => (
        <span lang={LOCALE_BCP47_TAGS[language]}>{chunks}</span>
      ),
    });
  };

  return (
    <div className={root()}>
      {languages.map((language) => {
        const previewId = `${previewIdPrefix}-${language}`;
        const description = describe(language);

        return (
          <div key={language}>
            <Button
              variant={BUTTON_VARIANT.GHOST}
              size={SIZE.XS}
              aria-pressed={language === selected}
              aria-label={t('editLanguage', { language: tLanguage(language) })}
              aria-describedby={previewId}
              onClick={() => onSelect(language)}
            >
              {description}
            </Button>
            <span id={previewId} className={preview()}>
              {description}
            </span>
          </div>
        );
      })}
    </div>
  );
};
