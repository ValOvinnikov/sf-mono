import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';

export const TableInsertForm = ({
  firstFieldId,
  renderField,
}: TRichTextInsertFormProps) => (
  <div id={firstFieldId}>{renderField(RICH_TEXT_TABLE_FIELD.ROWS)}</div>
);
