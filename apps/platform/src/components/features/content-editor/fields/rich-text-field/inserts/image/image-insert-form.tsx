import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { IMAGE_ALT_FIELD } from '@platform/utils/image-field-value/image-field-value';
import { IMAGE_LAYOUT_FIELD } from '@shinefold/config/constants';

export const ImageInsertForm = ({
  firstFieldId,
  renderField,
}: TRichTextInsertFormProps) => (
  <>
    <div id={firstFieldId}>{renderField(IMAGE_ALT_FIELD)}</div>
    {renderField(IMAGE_LAYOUT_FIELD)}
  </>
);
