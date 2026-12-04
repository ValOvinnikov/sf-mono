'use client';

import { readCodeFields } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/code-fields';
import { CodeLanguageSelect } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/components/code-language-select/code-language-select';
import { HighlightedLinesField } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/code/components/highlighted-lines-field/highlighted-lines-field';
import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  CODE_FILENAME_FIELD,
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
} from '@platform/constants/code-language';
import { hasLength } from '@shinefold/utils/primitives';

import { codeFormVariants } from './code-form-variants';

export const CodeForm = ({
  member,
  firstFieldId,
  renderField,
  setField,
}: TRichTextInsertFormProps) => {
  const { language, highlightedLines } = readCodeFields(member);
  const slots = codeFormVariants();

  return (
    <div className={slots.root()}>
      <div className={slots.row()}>
        <div id={firstFieldId}>
          <CodeLanguageSelect
            value={language}
            onChange={(next) => setField(CODE_LANGUAGE_FIELD, next)}
          />
        </div>
        {renderField(CODE_FILENAME_FIELD)}
      </div>
      <div className={slots.code()}>{renderField(CODE_TEXT_FIELD)}</div>
      <HighlightedLinesField
        lines={highlightedLines}
        onChange={(lines) =>
          setField(
            CODE_HIGHLIGHTED_LINES_FIELD,
            hasLength(lines) ? lines : undefined,
          )
        }
      />
    </div>
  );
};
