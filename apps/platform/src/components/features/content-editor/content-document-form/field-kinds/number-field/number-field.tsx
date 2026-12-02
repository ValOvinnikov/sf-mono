import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { FormField } from '@platform/components/shared/form-field';
import { TextInput } from '@platform/components/shared/text-input';
import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { isNumber } from 'remeda';

const toStoredNumber = (text: string): TMaybeUndefined<number> => {
  const number = Number(text);

  return hasLength(text.trim()) && Number.isFinite(number) ? number : undefined;
};
export const NumberField = ({
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => (
  <FormField {...toFormFieldProps(copy, access)}>
    <TextInput
      type={TEXT_INPUT_TYPE.NUMBER}
      value={isNumber(value) ? String(value) : ''}
      onChange={(text) => onChange(toStoredNumber(text))}
      isReadOnly={access.isReadOnly}
    />
  </FormField>
);
