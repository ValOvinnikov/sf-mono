import { isDefined, isEmpty, isFunction, mapToObj, pickBy } from 'remeda';

import { CONTENT_TYPE_KIND, FIELD_KIND } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import type {
  TContentModelContext,
  TContentValue,
} from './content-model-context';
import type { TContentType, TDocumentType, TObjectType } from './content-type';
import type { TField, TNamedField } from './field-types';

export type TFindContentType = (name: string) => TMaybeUndefined<TContentType>;

type TDefaultsScope = {
  context: TContentModelContext;
  findType: TFindContentType;
};

const getNestedDefaults = (
  fields: readonly TNamedField[],
  scope: TDefaultsScope,
): TMaybeUndefined<TContentValue> => {
  const nested = getDefaultValues(fields, scope);

  return isEmpty(nested) ? undefined : nested;
};

const getNamedDefaults = (
  type: string,
  scope: TDefaultsScope,
): TMaybeUndefined<TContentValue> => {
  const named = scope.findType(type);

  if (!isDefined(named) || named.kind === CONTENT_TYPE_KIND.RICH_TEXT) {
    return undefined;
  }

  const nested = getNestedDefaults(named.fields, scope);

  return nested && { _type: type, ...nested };
};

export const readStaticFieldDefault = (field: TField): unknown =>
  isFunction(field.default) ? undefined : field.default;

export const readFieldDefault = (
  field: TField,
  context: TContentModelContext,
): unknown =>
  isFunction(field.default)
    ? field.default(context)
    : readStaticFieldDefault(field);

const getFieldDefault = (
  field: TNamedField,
  scope: TDefaultsScope,
): unknown => {
  if (isDefined(field.default)) {
    return readFieldDefault(field, scope.context);
  }

  if (field.kind === FIELD_KIND.OBJECT) {
    return getNestedDefaults(field.fields, scope);
  }

  return field.kind === FIELD_KIND.NAMED
    ? getNamedDefaults(field.type, scope)
    : undefined;
};

const getDefaultValues = (
  fields: readonly TNamedField[],
  scope: TDefaultsScope,
): TContentValue =>
  pickBy(
    mapToObj(fields, (field) => [field.name, getFieldDefault(field, scope)]),
    isDefined,
  );

export const buildNewDocument = (
  { name, fields }: TDocumentType | TObjectType,
  context: TContentModelContext,
  findType: TFindContentType,
): TContentValue => ({
  _type: name,
  ...getDefaultValues(fields, { context, findType }),
});
