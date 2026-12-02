import { imageValueFields } from '@shinefold/config/content-model/built-in';
import type {
  TField,
  TNamedField,
} from '@shinefold/config/content-model/format';

import { FIELD_KIND, TYPESCRIPT_TYPE } from '@shinefold/config/constants';

import { renderLocalized } from './render-localized';
import { renderRichTextShape } from './render-rich-text';
import { toReferenceTypeName, toTypeName } from './type-name';
import {
  KEY_PROPERTY,
  keyed,
  objectSource,
  quote,
  requireMemberName,
  typeProperty,
  union,
  type TGeneratedTypes,
  type TPropertySource,
} from './type-source';

const IMAGE_TYPE = 'image';

const renderReferences = (
  targets: readonly string[],
  types: TGeneratedTypes,
): string[] =>
  targets.map((target) => {
    types.references.add(target);

    return toReferenceTypeName(target);
  });

export const renderProperties = (
  fields: readonly TNamedField[],
  types: TGeneratedTypes,
): TPropertySource[] =>
  fields.map((field) => ({
    name: field.name,
    type: renderFieldType(field, types),
    isOptional: true,
  }));

export const renderImageProperties = (
  fields: readonly TNamedField[],
  types: TGeneratedTypes,
): TPropertySource[] => [
  ...imageValueFields.map((entry) =>
    'isUnknown' in entry
      ? { name: entry.name, type: TYPESCRIPT_TYPE.UNKNOWN, isOptional: true }
      : {
          name: entry.name,
          type: renderFieldType(entry, types),
          isOptional: true,
        },
  ),
  ...renderProperties(fields, types),
];

const renderMembers = (field: TField, types: TGeneratedTypes): string[] => {
  switch (field.kind) {
    case FIELD_KIND.NAMED:
      return [keyed(toTypeName(field.type))];
    case FIELD_KIND.REFERENCE:
      return renderReferences(field.to, types).map(keyed);
    case FIELD_KIND.OBJECT:
      return [
        objectSource([
          ...renderProperties(field.fields, types),
          typeProperty(requireMemberName(field.name)),
          KEY_PROPERTY,
        ]),
      ];
    case FIELD_KIND.IMAGE:
      return [
        objectSource([
          ...renderImageProperties(field.fields ?? [], types),
          typeProperty(IMAGE_TYPE),
          KEY_PROPERTY,
        ]),
      ];
    default:
      return [renderFieldType(field, types)];
  }
};

const renderFieldType = (field: TField, types: TGeneratedTypes): string => {
  switch (field.kind) {
    case FIELD_KIND.STRING:
      return field.options
        ? union(Object.values(field.options).map(quote))
        : TYPESCRIPT_TYPE.STRING;
    case FIELD_KIND.NUMBER:
      return TYPESCRIPT_TYPE.NUMBER;
    case FIELD_KIND.BOOLEAN:
      return TYPESCRIPT_TYPE.BOOLEAN;
    case FIELD_KIND.SLUG:
      return 'Slug';
    case FIELD_KIND.CODE:
      return 'Code';
    case FIELD_KIND.REFERENCE:
      return union(renderReferences(field.to, types));
    case FIELD_KIND.ARRAY:
      return `Array<${union(field.of.flatMap((member) => renderMembers(member, types)))}>`;
    case FIELD_KIND.OBJECT:
      return objectSource(renderProperties(field.fields, types));
    case FIELD_KIND.NAMED:
      return toTypeName(field.type);
    case FIELD_KIND.IMAGE:
      return objectSource([
        ...renderImageProperties(field.fields ?? [], types),
        typeProperty(IMAGE_TYPE),
      ]);
    case FIELD_KIND.RICH_TEXT:
      return 'type' in field
        ? toTypeName(field.type)
        : renderRichTextShape(field.of);
    case FIELD_KIND.LOCALIZED:
      return renderLocalized(field.of, types, (of) =>
        renderFieldType(of, types),
      );
    case FIELD_KIND.TEXT:
    case FIELD_KIND.URL:
    case FIELD_KIND.DATETIME:
      return TYPESCRIPT_TYPE.STRING;
  }
};
