import { ComingSoonField } from '@platform/components/features/content-editor/content-document-form/field-kinds/coming-soon-field/coming-soon-field';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import {
  readRichTextShape,
  RichTextField,
} from '@platform/components/features/content-editor/fields/rich-text-field';

export const RichTextKindField = (props: TFieldKindProps) => {
  const { path, field, value, onChange, copy, access } = props;
  const shape = readRichTextShape(field);

  if (!shape) {
    return <ComingSoonField {...props} />;
  }

  return (
    <RichTextField
      formField={toFormFieldProps(copy, access)}
      shape={shape}
      path={path}
      value={Array.isArray(value) ? value : []}
      onChange={onChange}
      isReadOnly={access.isReadOnly || Boolean(access.lockReason)}
    />
  );
};
