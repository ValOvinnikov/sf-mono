import { SegmentedRadioGroup } from '@platform/components/shared/segmented-control';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPartialByLocale } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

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

  return (
    <SegmentedRadioGroup
      aria={{ label: t('languages') }}
      options={languages.map((language) => ({
        value: language,
        label: tLanguage(language),
        description:
          language === selected || texts[language]
            ? undefined
            : t('notTranslated'),
      }))}
      value={selected}
      onChange={onSelect}
    />
  );
};
