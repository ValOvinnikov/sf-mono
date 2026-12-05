import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import {
  readText,
  toStoredText,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';

export const StringField = ({
  value,
  onChange,
  copy,
  access,
  assist,
}: TFieldKindProps) => (
  <FormField {...toFormFieldProps(copy, access, false, assist)}>
    <TextInput
      value={readText(value)}
      onChange={(text) => onChange(toStoredText(text))}
      isReadOnly={access.isReadOnly || assist?.control.isReadOnly}
      className={assist?.control.className}
      placeholder={assist?.control.placeholder}
    />
  </FormField>
);
