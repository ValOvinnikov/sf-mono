import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import { toContentFieldKind } from '@platform/utils/content-field-kind/content-field-kind';
import {
  findContentType,
  type TNamedField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const imageFieldOf = (
  typeName: string,
  name?: TMaybeUndefined<string>,
): TNamedField => {
  const type = findContentType(typeName);
  const found =
    type && 'fields' in type
      ? type.fields.find((candidate) =>
          name
            ? candidate.name === name
            : toContentFieldKind(candidate) === CONTENT_FIELD_KIND.IMAGE,
        )
      : undefined;

  if (!found) throw new Error(`${typeName} has no image field`);

  return found;
};
