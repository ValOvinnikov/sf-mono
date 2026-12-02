import { FieldWarning } from '@platform/components/features/content-editor/content-document-form/components/field-warning/field-warning';
import { LockedReason } from '@platform/components/shared/locked-reason';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TFieldNotesProps = {
  warning: TMaybeUndefined<string>;
  lockReason: TMaybeUndefined<string>;
};

export const FieldNotes = ({ warning, lockReason }: TFieldNotesProps) => (
  <>
    {warning && <FieldWarning>{warning}</FieldWarning>}
    {lockReason && <LockedReason>{lockReason}</LockedReason>}
  </>
);
