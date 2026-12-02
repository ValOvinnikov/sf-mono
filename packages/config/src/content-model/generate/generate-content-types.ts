import type { TContentType } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  SANITY_SYSTEM_FIELD,
  TYPESCRIPT_TYPE,
} from '@shinefold/config/constants';

import { renderImageProperties, renderProperties } from './render-field';
import { renderRichTextShape } from './render-rich-text';
import {
  toLocalizedTypeName,
  toLocalizedValueTypeName,
  toLocalizedValueTypeValue,
  toReferenceTypeName,
  toTypeName,
} from './type-name';
import {
  keyed,
  objectSource,
  quote,
  typeProperty,
  type TGeneratedTypes,
  type TPropertySource,
} from './type-source';

export const ALL_CONTENT_TYPES_NAME = 'AllSanitySchemaTypes';

export type TGeneratedType = { name: string; source: string };

const SYSTEM_DOCUMENT_PROPERTIES: readonly TPropertySource[] = Object.values(
  SANITY_SYSTEM_FIELD,
).map((name) => ({ name, type: TYPESCRIPT_TYPE.STRING, isOptional: false }));

const renderContentType = (
  type: TContentType,
  types: TGeneratedTypes,
): string => {
  switch (type.kind) {
    case CONTENT_TYPE_KIND.RICH_TEXT:
      return renderRichTextShape(type);
    case CONTENT_TYPE_KIND.DOCUMENT:
      return objectSource([
        { name: '_id', type: TYPESCRIPT_TYPE.STRING, isOptional: false },
        typeProperty(type.name),
        ...SYSTEM_DOCUMENT_PROPERTIES,
        ...renderProperties(type.fields, types),
      ]);
    default:
      return objectSource([
        typeProperty(type.name),
        ...(type.isImage
          ? renderImageProperties(type.fields, types)
          : renderProperties(type.fields, types)),
      ]);
  }
};

const renderReferenceType = (target: string): TGeneratedType => ({
  name: toReferenceTypeName(target),
  source: objectSource([
    { name: '_ref', type: TYPESCRIPT_TYPE.STRING, isOptional: false },
    { name: '_type', type: quote('reference'), isOptional: false },
    { name: '_weak', type: TYPESCRIPT_TYPE.BOOLEAN, isOptional: true },
    {
      name: '[internalGroqTypeReferenceTo]',
      type: quote(target),
      isOptional: true,
    },
  ]),
});

const renderLocalizedTypes = (
  suffix: string,
  valueType: string,
): TGeneratedType[] => [
  {
    name: toLocalizedTypeName(suffix),
    source: `Array<${keyed(toLocalizedValueTypeName(suffix))}>`,
  },
  {
    name: toLocalizedValueTypeName(suffix),
    source: objectSource([
      typeProperty(toLocalizedValueTypeValue(suffix)),
      { name: 'value', type: valueType, isOptional: true },
      { name: 'language', type: TYPESCRIPT_TYPE.STRING, isOptional: true },
    ]),
  },
];

export const generateContentTypeSources = (
  contentTypes: readonly TContentType[],
): TGeneratedType[] => {
  const types: TGeneratedTypes = {
    references: new Set(),
    localized: new Map(),
  };
  const described = contentTypes.map((type) => ({
    name: toTypeName(type.name),
    source: renderContentType(type, types),
  }));
  const generated = [
    ...described,
    ...[...types.references].map(renderReferenceType),
    ...[...types.localized].flatMap(([suffix, valueType]) =>
      renderLocalizedTypes(suffix, valueType),
    ),
  ];

  return [
    ...generated,
    {
      name: ALL_CONTENT_TYPES_NAME,
      source: generated.map(({ name }) => name).join(' | '),
    },
  ];
};
