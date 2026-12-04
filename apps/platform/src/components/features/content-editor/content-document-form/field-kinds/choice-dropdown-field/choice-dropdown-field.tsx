'use client';

import {
  readChoice,
  toChoiceOptions,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-options';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { useOptionName } from '@platform/components/features/content-editor/content-document-form/use-option-name';
import { FormField } from '@platform/components/shared/form-field';
import { OptionSelect } from '@platform/components/shared/option-select';

export const ChoiceDropdownField = (props: TFieldKindProps) => {
  const { value, onChange, copy, access } = props;
  const options = toChoiceOptions(props, useOptionName(props));

  return (
    <FormField {...toFormFieldProps(copy, access, true)}>
      <OptionSelect
        options={options}
        value={readChoice(value)}
        onChange={onChange}
        aria={{ label: copy.label, describedBy: access.describedBy }}
        lock={{ isLocked: access.isReadOnly || Boolean(access.lockReason) }}
      />
    </FormField>
  );
};
