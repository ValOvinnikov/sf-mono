import { FIELD_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  TEMPLATE_FIELD,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const templateTypeOf = (typeName: string): TMaybeUndefined<string> => {
  const type = findContentType(typeName);
  const field =
    type && 'fields' in type
      ? type.fields.find(({ name }) => name === TEMPLATE_FIELD)
      : undefined;

  return field?.kind === FIELD_KIND.REFERENCE ? field.to[0] : undefined;
};
