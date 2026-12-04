import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import { FIELD_KIND, type TLocaleIsoCode } from '@shinefold/config/constants';
import {
  readLocalizedValue,
  readObject,
  type TField,
  type TNamedField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

const LINE_BREAK = /\r?\n/;

export type TFirstFilledLineScope = {
  language: TLocaleIsoCode;
  isHidden: (field: TNamedField, parent: unknown) => boolean;
  optionName: (field: TField, copyKey: string, value: string) => string;
};

type TFieldsOwner = {
  fields: readonly TNamedField[];
  copyKey: string;
  value: unknown;
};

const toFirstLine = (text: string): TMaybeUndefined<string> => {
  const [line = ''] = text.trim().split(LINE_BREAK);

  return hasLength(line) ? line : undefined;
};

const readTextLine = (
  field: TField,
  copyKey: string,
  value: unknown,
  scope: TFirstFilledLineScope,
): TMaybeUndefined<string> => {
  if (!isString(value) || !hasLength(value.trim())) {
    return undefined;
  }

  if ('options' in field && field.options) {
    return scope.optionName(field, copyKey, value);
  }

  return field.kind === FIELD_KIND.STRING || field.kind === FIELD_KIND.TEXT
    ? toFirstLine(value)
    : undefined;
};

const readFieldLine = (
  field: TNamedField,
  owner: TFieldsOwner,
  scope: TFirstFilledLineScope,
): TMaybeUndefined<string> => {
  const value = readObject(owner.value)[field.name];
  const copyKey = contentFieldCopyKey(owner.copyKey, field.name);
  const group = getGroupFields(field);

  if (scope.isHidden(field, owner.value)) {
    return undefined;
  }

  if (group) {
    return firstFilledLine(
      { fields: group.fields, copyKey: group.typeName ?? copyKey, value },
      scope,
    );
  }

  return field.kind === FIELD_KIND.LOCALIZED
    ? readTextLine(
        field.of,
        copyKey,
        readLocalizedValue(value, scope.language),
        scope,
      )
    : readTextLine(field, copyKey, value, scope);
};

export const firstFilledLine = (
  owner: TFieldsOwner,
  scope: TFirstFilledLineScope,
): TMaybeUndefined<string> =>
  owner.fields.reduce<TMaybeUndefined<string>>(
    (line, field) => line ?? readFieldLine(field, owner, scope),
    undefined,
  );
