import {
  findMemberField,
  readObject,
  type TContentModelContext,
  type TContentPath,
  type TContentProblem,
  type TContentValue,
  type TField,
  type TFindContentType,
  type TNamedField,
} from '@shinefold/config/content-model/format';
import { isPlainObject } from '@shinefold/utils/primitives';

import { CONTENT_TYPE_KIND, FIELD_KIND } from '@shinefold/config/constants';

import { checkRules, checkTypeRules } from './check-rules';
import { toUndeclaredMemberProblem } from './member-field';
import { checkMembers, checkRichText } from './rich-text';
import { toRuleField } from './rule-field';

export type TWalkScope = {
  document: TContentValue;
  context: TContentModelContext;
  findType: TFindContentType;
};

type TWalk = (value: unknown, path: TContentPath) => TContentProblem[];

const checkFields = (
  fields: readonly TNamedField[],
  value: unknown,
  path: TContentPath,
  scope: TWalkScope,
): TContentProblem[] =>
  isPlainObject(value)
    ? fields.flatMap((field) =>
        checkField(
          field,
          value[field.name],
          [...path, field.name],
          value,
          scope,
        ),
      )
    : [];

export const checkNamedValue = (
  typeName: string,
  value: unknown,
  path: TContentPath,
  parent: TContentValue,
  scope: TWalkScope,
): TContentProblem[] => {
  const type = scope.findType(typeName);

  if (!type) {
    return [];
  }

  return type.kind === CONTENT_TYPE_KIND.RICH_TEXT
    ? checkRichText(type, value, path, (name, member, memberPath) =>
        checkNamedValue(name, member, memberPath, parent, scope),
      )
    : [
        ...checkTypeRules(
          type.rules ?? [],
          { document: scope.document, parent, value, context: scope.context },
          path,
        ),
        ...checkFields(type.fields, value, path, scope),
      ];
};

const checkChildren = (
  field: TField,
  parent: TContentValue,
  scope: TWalkScope,
): TWalk => {
  switch (field.kind) {
    case FIELD_KIND.OBJECT:
      return (value, path) => checkFields(field.fields, value, path, scope);
    case FIELD_KIND.IMAGE:
      return (value, path) =>
        checkFields(field.fields ?? [], value, path, scope);
    case FIELD_KIND.NAMED:
    case FIELD_KIND.RICH_TEXT:
      return (value, path) =>
        'of' in field
          ? checkRichText(field.of, value, path, (name, member, memberPath) =>
              checkNamedValue(name, member, memberPath, parent, scope),
            )
          : checkNamedValue(field.type, value, path, parent, scope);
    case FIELD_KIND.ARRAY:
      return (value, path) =>
        checkMembers(value, path, (member, memberPath) => {
          const memberField = findMemberField(field.of, member);

          return memberField
            ? checkField(memberField, member, memberPath, parent, scope)
            : [toUndeclaredMemberProblem(member, memberPath)];
        });
    case FIELD_KIND.LOCALIZED:
      return (value, path) =>
        checkMembers(value, path, (entry, entryPath) =>
          checkField(
            field.of,
            readObject(entry).value,
            [...entryPath, 'value'],
            readObject(entry),
            scope,
          ),
        );
    default:
      return () => [];
  }
};

const checkField = (
  field: TField,
  value: unknown,
  path: TContentPath,
  parent: TContentValue,
  scope: TWalkScope,
): TContentProblem[] => [
  ...checkRules(
    toRuleField(field, scope.findType),
    { document: scope.document, parent, value, context: scope.context },
    path,
  ),
  ...checkChildren(field, parent, scope)(value, path),
];
