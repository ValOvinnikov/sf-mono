import { isPlainObject } from '@shinefold/utils/primitives';

import {
  CONTENT_TYPE_KIND,
  FIELD_KIND,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';

import {
  getMemberSegment,
  readMembers,
  type TContentPath,
} from './content-problem';
import type { TDocumentType, TObjectType } from './content-type';
import type { TField, TNamedField } from './field-types';
import { hasLocalizedValue } from './localized-value';
import { findMemberField } from './member-field';
import type { TFindContentType } from './new-document';

type TMissingScope = {
  defaultLanguage: TLocaleIsoCode;
  language: TLocaleIsoCode;
  findType: TFindContentType;
};

const findInFields = (
  fields: readonly TNamedField[],
  value: unknown,
  path: TContentPath,
  scope: TMissingScope,
): readonly TContentPath[] =>
  isPlainObject(value)
    ? fields.flatMap((field) =>
        findInField(field, value[field.name], [...path, field.name], scope),
      )
    : [];

const findInNamed = (
  typeName: string,
  value: unknown,
  path: TContentPath,
  scope: TMissingScope,
): readonly TContentPath[] => {
  const type = scope.findType(typeName);

  return type && type.kind !== CONTENT_TYPE_KIND.RICH_TEXT
    ? findInFields(type.fields, value, path, scope)
    : [];
};

const findInMembers = (
  of: readonly TField[],
  value: unknown,
  path: TContentPath,
  scope: TMissingScope,
): readonly TContentPath[] =>
  readMembers(value).flatMap((member, index) => {
    const memberField = findMemberField(of, member);

    return memberField
      ? findInField(
          memberField,
          member,
          [...path, getMemberSegment(member, index)],
          scope,
        )
      : [];
  });

const findInField = (
  field: TField,
  value: unknown,
  path: TContentPath,
  scope: TMissingScope,
): readonly TContentPath[] => {
  switch (field.kind) {
    case FIELD_KIND.LOCALIZED:
      return hasLocalizedValue(value, scope.defaultLanguage) &&
        !hasLocalizedValue(value, scope.language)
        ? [path]
        : [];
    case FIELD_KIND.OBJECT:
      return findInFields(field.fields, value, path, scope);
    case FIELD_KIND.IMAGE:
      return findInFields(field.fields ?? [], value, path, scope);
    case FIELD_KIND.NAMED:
      return findInNamed(field.type, value, path, scope);
    case FIELD_KIND.ARRAY:
      return findInMembers(field.of, value, path, scope);
    default:
      return [];
  }
};

export const findMissingLocalizedPaths = (
  document: unknown,
  { fields }: TDocumentType | TObjectType,
  scope: TMissingScope,
): readonly TContentPath[] => findInFields(fields, document, [], scope);
