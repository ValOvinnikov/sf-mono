import {
  isFieldHidden,
  readObject,
  type TNamedField,
  type TFieldScope,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';

export type TGroupHeading = {
  label: string;
  isOnlyShownField: boolean;
};

export const shownFields = (
  fields: readonly TNamedField[],
  { document, value, context }: Omit<TFieldScope, 'parent'>,
): readonly TNamedField[] => {
  const parent = readObject(value);

  return fields.filter(
    (field) =>
      !isFieldHidden(field, {
        document,
        parent,
        value: parent[field.name],
        context,
      }),
  );
};

export const isFieldLabelHidden = (
  label: string,
  group: TMaybeUndefined<TGroupHeading>,
): boolean =>
  !isUndefined(group) && (group.isOnlyShownField || label === group.label);
