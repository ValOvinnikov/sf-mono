import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import {
  readText,
  toStoredText,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';

export const UrlField = ({
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => (
  <FormField {...toFormFieldProps(copy, access)}>
    <TextInput
      type={TEXT_INPUT_TYPE.URL}
      value={readText(value)}
      onChange={(text) => onChange(toStoredText(text))}
      isReadOnly={access.isReadOnly}
    />
  </FormField>
);
