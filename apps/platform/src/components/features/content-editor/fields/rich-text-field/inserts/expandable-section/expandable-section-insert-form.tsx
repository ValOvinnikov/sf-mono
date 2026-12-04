import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { BODY_FIELD, TITLE_FIELD } from '@shinefold/config/content-model';

export const ExpandableSectionInsertForm = ({
  firstFieldId,
  renderField,
}: TRichTextInsertFormProps) => (
  <>
    <div id={firstFieldId}>{renderField(TITLE_FIELD)}</div>
    {renderField(BODY_FIELD)}
  </>
);
