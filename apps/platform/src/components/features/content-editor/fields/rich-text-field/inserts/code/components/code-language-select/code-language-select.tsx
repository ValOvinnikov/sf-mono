'use client';

import {
  CODE_LANGUAGE_COPY_KEY,
  CODE_LANGUAGES,
  codeLanguageName,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import { FormField } from '@platform/components/shared/form-field';
import { Select } from '@platform/components/shared/select';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

type TCodeLanguageSelectProps = {
  value: string;
  onChange: (language: string) => void;
};

export const CodeLanguageSelect = ({
  value,
  onChange,
}: TCodeLanguageSelectProps) => {
  const tModel = useTranslations('contentModel');
  const language = hasLength(value) ? value : CODE_LANGUAGE.TEXT;

  return (
    <FormField label={tModel(contentModelCopy.label(CODE_LANGUAGE_COPY_KEY))}>
      <Select value={language} onChange={onChange}>
        <Select.Trigger>{codeLanguageName(language, tModel)}</Select.Trigger>
        <Select.Popup>
          {CODE_LANGUAGES.map((option) => (
            <Select.Item key={option} value={option}>
              <Select.ItemText>
                {codeLanguageName(option, tModel)}
              </Select.ItemText>
            </Select.Item>
          ))}
        </Select.Popup>
      </Select>
    </FormField>
  );
};
