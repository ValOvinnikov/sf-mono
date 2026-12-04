import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  CODE_FILENAME_FIELD,
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE_FIELD,
  CODE_TEXT_FIELD,
} from '@platform/constants/code-language';

import { codeFormVariants } from './code-form-variants';

export const CodeForm = ({
  firstFieldId,
  renderField,
}: TRichTextInsertFormProps) => {
  const slots = codeFormVariants();

  return (
    <div className={slots.root()}>
      <div className={slots.row()}>
        <div id={firstFieldId}>{renderField(CODE_LANGUAGE_FIELD)}</div>
        {renderField(CODE_FILENAME_FIELD)}
      </div>
      <div className={slots.code()}>{renderField(CODE_TEXT_FIELD)}</div>
      {renderField(CODE_HIGHLIGHTED_LINES_FIELD)}
    </div>
  );
};
