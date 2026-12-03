import { FIELD_KIND } from '@shinefold/config/constants';
import { findContentType, type TField } from '@shinefold/config/content-model';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { unique, values } from 'remeda';

const fieldTargetTypes = (
  field: TField,
  seenTypes: Set<string>,
): readonly string[] => {
  switch (field.kind) {
    case FIELD_KIND.REFERENCE:
      return field.to;
    case FIELD_KIND.ARRAY:
      return field.of.flatMap((member) => fieldTargetTypes(member, seenTypes));
    case FIELD_KIND.OBJECT:
      return field.fields.flatMap((child) =>
        fieldTargetTypes(child, seenTypes),
      );
    case FIELD_KIND.LOCALIZED:
      return fieldTargetTypes(field.of, seenTypes);
    case FIELD_KIND.NAMED:
      return typeTargetTypes(field.type, seenTypes);
    default:
      return [];
  }
};

const typeTargetTypes = (
  typeName: string,
  seenTypes: Set<string>,
): readonly string[] => {
  const type = findContentType(typeName);

  if (seenTypes.has(typeName) || !type || !('fields' in type)) {
    return [];
  }

  seenTypes.add(typeName);

  return type.fields.flatMap((field) => fieldTargetTypes(field, seenTypes));
};

export const referenceTargetTypes = (typeName: string): string[] =>
  unique([...typeTargetTypes(typeName, new Set())]);

export const referencedIds = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return unique(value.flatMap(referencedIds));
  }

  if (!isPlainObject(value)) {
    return [];
  }

  const { _ref: ref } = value;

  return isString(ref) ? [ref] : unique(values(value).flatMap(referencedIds));
};
