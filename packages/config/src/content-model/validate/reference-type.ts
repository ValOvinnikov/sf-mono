import {
  readObject,
  type TContentModelContext,
  type TContentPath,
  type TContentProblem,
  type TField,
} from '@shinefold/config/content-model/format';

import { FIELD_KIND } from '@shinefold/config/constants';

import { toUndeclaredTypeProblem } from './member-field';

export const checkReferenceType = (
  field: TField,
  value: unknown,
  { documents = [] }: TContentModelContext,
  path: TContentPath,
): TContentProblem[] => {
  if (field.kind !== FIELD_KIND.REFERENCE) {
    return [];
  }

  const { _ref: ref } = readObject(value);
  const referenced = documents.find(({ _id }) => _id === ref);

  return referenced && !field.to.includes(referenced._type)
    ? [toUndeclaredTypeProblem(referenced._type, path)]
    : [];
};
