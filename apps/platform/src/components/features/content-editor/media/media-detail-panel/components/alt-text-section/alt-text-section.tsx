'use client';

import { useAssetAutosaveContext } from '@platform/components/features/content-editor/media/media-detail-panel/asset-autosave-provider';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import {
  MEDIA_ALT_TEXT_MAX_LENGTH,
  MEDIA_ASSET_CHANGE,
} from '@platform/constants/media';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPartialByLocale } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { isShallowEqual, pickBy } from 'remeda';

import { altTextSectionVariants } from './alt-text-section-variants';
import { AltTextLanguages } from './components/alt-text-languages';

export type TAltTextSectionProps = {
  altText: TPartialByLocale<string>;
  defaultLanguage: TLocaleIsoCode;
  languages: readonly TLocaleIsoCode[];
  isReadOnly: boolean;
};

const isTooLong = (text = '') => text.length > MEDIA_ALT_TEXT_MAX_LENGTH;

export const AltTextSection = ({
  altText,
  defaultLanguage,
  languages,
  isReadOnly,
}: TAltTextSectionProps) => {
  const t = useTranslations('contentEditor.altText');
  const tLanguage = useTranslations('languageNames');
  const { saveChange } = useAssetAutosaveContext();
  const [texts, setTexts] = useState(altText);
  const [language, setLanguage] = useState(defaultLanguage);
  const sentRef = useRef(altText);
  const isMultilingual = hasArrayGotMultipleItems(languages);
  const text = texts[language] ?? '';
  const tooLongElsewhere = languages.find(
    (other) => other !== language && isTooLong(texts[other]),
  );

  const describeProblem = () => {
    if (isTooLong(text)) return t('tooLong');
    if (!tooLongElsewhere) return undefined;
    return t('tooLongInLanguage', { language: tLanguage(tooLongElsewhere) });
  };

  const leave = () => {
    if (isReadOnly) return;
    const next = {
      ...sentRef.current,
      ...pickBy(texts, (value) => !isTooLong(value)),
    };
    if (isShallowEqual(next, sentRef.current)) return;
    sentRef.current = next;
    saveChange(MEDIA_ASSET_CHANGE.ALT_TEXT, next);
  };

  return (
    <div className={altTextSectionVariants()} onBlur={leave}>
      <FormField
        label={
          isMultilingual
            ? t('labelInLanguage', { language: tLanguage(language) })
            : t('label')
        }
        hint={t('hint')}
        error={describeProblem()}
      >
        <TextInput
          value={text}
          onChange={(next) => setTexts({ ...texts, [language]: next })}
          isReadOnly={isReadOnly}
        />
      </FormField>
      {isMultilingual && (
        <AltTextLanguages
          languages={languages}
          texts={texts}
          selected={language}
          onSelect={setLanguage}
        />
      )}
    </div>
  );
};
