import { Field } from '@base-ui/react/field';

import { deletedReferenceNoteVariants } from './deleted-reference-note-variants';

export type TDeletedReferenceNoteProps = {
  children: string;
};

export const DeletedReferenceNote = ({
  children,
}: TDeletedReferenceNoteProps) => (
  <Field.Description className={deletedReferenceNoteVariants()}>
    {children}
  </Field.Description>
);
