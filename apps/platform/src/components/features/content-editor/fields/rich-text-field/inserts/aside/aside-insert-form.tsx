import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  ASIDE_BODY_FIELD,
  ASIDE_KIND_FIELD,
} from '@shinefold/config/constants';

export const AsideInsertForm = ({
  firstFieldId,
  renderField,
}: TRichTextInsertFormProps) => (
  <>
    <div id={firstFieldId}>{renderField(ASIDE_KIND_FIELD)}</div>
    {renderField(ASIDE_BODY_FIELD)}
  </>
);
