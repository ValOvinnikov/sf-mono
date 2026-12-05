'use client';

import { useContentFieldAssist } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-assist-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import {
  readText,
  toStoredText,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { FormField } from '@platform/components/shared/form-field';
import { Textarea } from '@platform/components/shared/textarea';
import { FIELD_KIND } from '@shinefold/config/constants';

export const TextField = ({
  path,
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const assist = useContentFieldAssist(path);

  return (
    <FormField {...toFormFieldProps(copy, access, false, assist)}>
      <Textarea
        rows={field.kind === FIELD_KIND.TEXT ? field.rows : undefined}
        value={readText(value)}
        onChange={(text) => {
          onChange(toStoredText(text));
          assist?.onType();
        }}
        isReadOnly={
          access.isReadOnly ||
          Boolean(access.lockReason) ||
          assist?.control.isReadOnly
        }
        tint={assist?.control.tint}
        placeholder={assist?.control.placeholder}
      />
    </FormField>
  );
};
