import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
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

const isWrittenText = (field: TField): boolean =>
  (field.kind === FIELD_KIND.STRING && !field.options) ||
  field.kind === FIELD_KIND.TEXT;

const toFirstLine = (value: unknown): TMaybeUndefined<string> => {
  const [line] = isString(value) ? value.trim().split(LINE_BREAK) : [];

  return line && hasLength(line) ? line : undefined;
};

const readFieldLine = (
  field: TNamedField,
  parent: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> => {
  const value = readObject(parent)[field.name];
  const group = getGroupFields(field);

  if (group) {
    return firstFilledLine(group.fields, value, language);
  }

  if (field.kind === FIELD_KIND.LOCALIZED) {
    return isWrittenText(field.of)
      ? toFirstLine(readLocalizedValue(value, language))
      : undefined;
  }

  return isWrittenText(field) ? toFirstLine(value) : undefined;
};

export const firstFilledLine = (
  fields: readonly TNamedField[],
  parent: unknown,
  language: TLocaleIsoCode,
): TMaybeUndefined<string> =>
  fields.reduce<TMaybeUndefined<string>>(
    (line, field) => line ?? readFieldLine(field, parent, language),
    undefined,
  );
