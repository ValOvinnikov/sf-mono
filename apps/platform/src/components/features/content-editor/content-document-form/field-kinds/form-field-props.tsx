import { FieldNotes } from '@platform/components/features/content-editor/content-document-form/components/field-notes/field-notes';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import type { TFormFieldProps } from '@platform/components/shared/form-field';

export const toFormFieldProps = (
  {
    label,
    isLabelHidden,
    isHintHidden,
    hint,
    error,
    warning,
  }: TFieldKindProps['copy'],
  { lockReason, describedBy, lang }: TFieldKindProps['access'],
  hasOwnAccessibleName?: boolean,
): Omit<TFormFieldProps, 'children'> => ({
  label,
  hint,
  error,
  control: {
    describedBy,
    isLocked: Boolean(lockReason),
    hasOwnAccessibleName,
    isLabelHidden,
    isHintHidden,
    lang,
  },
  footer: <FieldNotes warning={warning} lockReason={lockReason} />,
});
