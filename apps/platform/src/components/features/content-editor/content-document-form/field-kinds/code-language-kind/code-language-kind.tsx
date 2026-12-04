'use client';

import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import {
  CODE_LANGUAGES,
  codeLanguageName,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import { FormField } from '@platform/components/shared/form-field';
import { Select } from '@platform/components/shared/select';
import { CODE_LANGUAGE } from '@platform/constants/code-language';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export const CodeLanguageKind = ({
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const tModel = useTranslations('contentModel');
  const stored = readText(value);
  const language = hasLength(stored) ? stored : CODE_LANGUAGE.TEXT;

  return (
    <FormField {...toFormFieldProps(copy, access)}>
      <Select
        value={language}
        onChange={onChange}
        isLocked={access.isReadOnly || Boolean(access.lockReason)}
      >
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
