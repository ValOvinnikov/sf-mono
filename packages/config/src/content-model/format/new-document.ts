import { isDefined, isEmpty, isFunction, mapToObj, pickBy } from 'remeda';

import { FIELD_KIND } from '@shinefold/config/constants';

import type {
  TContentModelContext,
  TContentValue,
} from './content-model-context';
import type { TDocumentType, TObjectType } from './content-type';
import type { TNamedField } from './field-types';

const getFieldDefault = (
  field: TNamedField,
  context: TContentModelContext,
): unknown => {
  if (isDefined(field.default)) {
    return isFunction(field.default) ? field.default(context) : field.default;
  }

  if (field.kind !== FIELD_KIND.OBJECT) {
    return undefined;
  }

  const nested = getDefaultValues(field.fields, context);

  return isEmpty(nested) ? undefined : nested;
};

export const getDefaultValues = (
  fields: readonly TNamedField[],
  context: TContentModelContext,
): TContentValue =>
  pickBy(
    mapToObj(fields, (field) => [field.name, getFieldDefault(field, context)]),
    isDefined,
  );

export const buildNewDocument = (
  { name, fields }: TDocumentType | TObjectType,
  context: TContentModelContext,
): TContentValue => ({ _type: name, ...getDefaultValues(fields, context) });
