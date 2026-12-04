'use client';

import {
  CODE_LANGUAGES,
  codeLanguageName,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import { Select } from '@platform/components/shared/select';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TCodeLanguageSelectProps = {
  id: string;
  value: TMaybeUndefined<string>;
  onChange: (language: string) => void;
};

export const CodeLanguageSelect = ({
  id,
  value = CODE_LANGUAGE.TEXT,
  onChange,
}: TCodeLanguageSelectProps) => {
  const t = useTranslations('contentEditor.richText');

  return (
    <Select value={value} onChange={onChange}>
      <Select.Trigger id={id}>{codeLanguageName(value, t)}</Select.Trigger>
      <Select.Popup>
        {CODE_LANGUAGES.map((language) => (
          <Select.Item key={language} value={language}>
            <Select.ItemText>{codeLanguageName(language, t)}</Select.ItemText>
          </Select.Item>
        ))}
      </Select.Popup>
    </Select>
  );
};
