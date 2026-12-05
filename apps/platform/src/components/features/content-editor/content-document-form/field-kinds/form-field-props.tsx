import { FieldNotes } from '@platform/components/features/content-editor/content-document-form/components/field-notes/field-notes';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import type { TFormFieldProps } from '@platform/components/shared/form-field';
import type { ReactNode } from 'react';

export const withAssistBadge = (
  label: string,
  assist: TFieldKindProps['assist'],
): ReactNode =>
  assist?.badge ? (
    <>
      {label}
      {assist.badge}
    </>
  ) : (
    label
  );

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
  assist?: TFieldKindProps['assist'],
): Omit<TFormFieldProps, 'children'> => ({
  label: withAssistBadge(label, assist),
  hint,
  error,
  actions: assist?.actions,
  control: {
    describedBy,
    isLocked: Boolean(lockReason),
    hasOwnAccessibleName,
    isLabelHidden,
    isHintHidden,
    lang,
  },
  footer: (
    <>
      <FieldNotes warning={warning} lockReason={lockReason} />
      {assist?.footer}
    </>
  ),
});
