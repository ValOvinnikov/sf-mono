'use client';

import {
  readChoice,
  toChoiceOptions,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/choice-options';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { FormField } from '@platform/components/shared/form-field';
import { SegmentedRadioGroup } from '@platform/components/shared/segmented-control';

export const ChoiceRadioField = (props: TFieldKindProps) => {
  const { value, onChange, copy, access } = props;

  return (
    <FormField {...toFormFieldProps(copy, access, true)}>
      <SegmentedRadioGroup
        options={toChoiceOptions(props)}
        value={readChoice(value) ?? ''}
        onChange={onChange}
        aria={{ label: copy.label, describedBy: access.describedBy }}
        lock={{ isLocked: access.isReadOnly || Boolean(access.lockReason) }}
      />
    </FormField>
  );
};
