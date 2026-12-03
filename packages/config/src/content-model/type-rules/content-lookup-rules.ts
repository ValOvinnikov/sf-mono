import {
  type TContentRuleDescription,
  type TField,
  type TFindContentType,
  type TLookupRule,
  type TRichTextShape,
} from '@shinefold/config/content-model/format';
import { findContentType } from '@shinefold/config/content-model/registry';
import { groupBy, values } from 'remeda';

import {
  CONTENT_TYPE_KIND,
  FIELD_KIND,
  RULE_LEVEL,
} from '@shinefold/config/constants';

type TWalkScope = { findType: TFindContentType; seen: readonly string[] };

export const isLookupRule = (
  rule: TContentRuleDescription,
): rule is TLookupRule => 'lookup' in rule;

const lookupsOf = (
  rules: readonly TContentRuleDescription[] = [],
): readonly TLookupRule[] => rules.filter(isLookupRule);

const fromRichText = (
  { embeds, annotations }: TRichTextShape,
  scope: TWalkScope,
): readonly TLookupRule[] =>
  [...embeds, ...annotations].flatMap((name) => fromType(name, scope));

const fromChildren = (
  field: TField,
  scope: TWalkScope,
): readonly TLookupRule[] => {
  switch (field.kind) {
    case FIELD_KIND.OBJECT:
      return field.fields.flatMap((child) => fromField(child, scope));
    case FIELD_KIND.IMAGE:
      return (field.fields ?? []).flatMap((child) => fromField(child, scope));
    case FIELD_KIND.NAMED:
      return fromType(field.type, scope);
    case FIELD_KIND.RICH_TEXT:
      return 'type' in field
        ? fromType(field.type, scope)
        : fromRichText(field.of, scope);
    case FIELD_KIND.ARRAY:
      return field.of.flatMap((member) => fromField(member, scope));
    case FIELD_KIND.LOCALIZED:
      return fromField(field.of, scope);
    default:
      return [];
  }
};

const fromField = (
  field: TField,
  scope: TWalkScope,
): readonly TLookupRule[] => [
  ...lookupsOf(field.rules),
  ...fromChildren(field, scope),
];

const fromType = (
  name: string,
  { findType, seen }: TWalkScope,
): readonly TLookupRule[] => {
  const type = seen.includes(name) ? undefined : findType(name);

  if (!type) {
    return [];
  }

  const scope = { findType, seen: [...seen, name] };

  return type.kind === CONTENT_TYPE_KIND.RICH_TEXT
    ? fromRichText(type, scope)
    : [
        ...lookupsOf(type.rules),
        ...type.fields.flatMap((field) => fromField(field, scope)),
      ];
};

const toStrictest = ([first, ...rest]: readonly [
  TLookupRule,
  ...TLookupRule[],
]): TLookupRule =>
  rest.some(({ level }) => level === RULE_LEVEL.ERROR)
    ? { lookup: first.lookup, level: RULE_LEVEL.ERROR }
    : first;

export const listContentLookupRules = (
  typeName: string,
  findType: TFindContentType = findContentType,
): readonly TLookupRule[] =>
  values(
    groupBy(fromType(typeName, { findType, seen: [] }), (rule) => rule.lookup),
  ).map(toStrictest);
