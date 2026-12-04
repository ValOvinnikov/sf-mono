'use client';

import { toStoredText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { readCodeFields } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import { CodeLanguageSelect } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/components/code-language-select/code-language-select';
import { HighlightedLinesField } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/components/highlighted-lines-field/highlighted-lines-field';
import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { Textarea } from '@platform/components/shared/textarea';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { codeFormVariants } from './code-form-variants';

const MIN_CODE_ROWS = 4;

export const CodeForm = ({
  member,
  firstFieldId,
  onChange,
}: TRichTextInsertFormProps) => {
  const t = useTranslations('contentEditor.richText.code');
  const { language, filename, code, highlightedLines } = readCodeFields(member);
  const slots = codeFormVariants();

  return (
    <div className={slots.root()}>
      <div className={slots.row()}>
        <FormField label={t('languageLabel')}>
          <CodeLanguageSelect
            id={firstFieldId}
            value={language}
            onChange={(next) => onChange({ language: next })}
          />
        </FormField>
        <FormField label={t('filenameLabel')}>
          <TextInput
            value={filename}
            onChange={(next) => onChange({ filename: toStoredText(next) })}
          />
        </FormField>
      </div>
      <FormField label={t('codeLabel')}>
        <Textarea
          value={code}
          rows={Math.max(MIN_CODE_ROWS, code.split('\n').length)}
          onChange={(next) => onChange({ code: toStoredText(next) })}
          className={slots.code()}
        />
      </FormField>
      <HighlightedLinesField
        lines={highlightedLines}
        onChange={(lines) =>
          onChange({ highlightedLines: hasLength(lines) ? lines : undefined })
        }
      />
    </div>
  );
};
