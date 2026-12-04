'use client';

import { useAssetAutosaveContext } from '@platform/components/features/content-editor/media/media-detail-panel/asset-autosave-provider';
import { Button } from '@platform/components/shared/button';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  MEDIA_ALT_TEXT_MAX_LENGTH,
  MEDIA_ASSET_CHANGE,
} from '@platform/constants/media';
import { SIZE } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPartialByLocale } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { isShallowEqual, values } from 'remeda';

import { altTextSectionVariants } from './alt-text-section-variants';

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
  const { languages: languagesSlot } = altTextSectionVariants();
  const isMultilingual = hasArrayGotMultipleItems(languages);
  const text = texts[language] ?? '';

  const leave = () => {
    if (isReadOnly || isShallowEqual(texts, sentRef.current)) return;
    if (values(texts).some((value) => isTooLong(value))) return;
    sentRef.current = texts;
    saveChange(MEDIA_ASSET_CHANGE.ALT_TEXT, texts);
  };

  const otherLanguages = languages.filter((other) => other !== language);

  return (
    <div onBlur={leave}>
      <FormField
        label={
          isMultilingual
            ? t('labelInLanguage', { language: tLanguage(language) })
            : t('label')
        }
        hint={t('hint')}
        error={isTooLong(text) ? t('tooLong') : undefined}
        footer={
          isMultilingual && (
            <div className={languagesSlot()}>
              {otherLanguages.map((other) => {
                const otherText = texts[other];
                const name = tLanguage(other);

                return (
                  <Button
                    key={other}
                    variant={BUTTON_VARIANT.GHOST}
                    size={SIZE.XS}
                    onClick={() => setLanguage(other)}
                  >
                    {otherText
                      ? t('translated', { language: name, text: otherText })
                      : t('notTranslated', { language: name })}
                  </Button>
                );
              })}
            </div>
          )
        }
      >
        <TextInput
          value={text}
          onChange={(next) => setTexts({ ...texts, [language]: next })}
          isReadOnly={isReadOnly}
        />
      </FormField>
    </div>
  );
};
