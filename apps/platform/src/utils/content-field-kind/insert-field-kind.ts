import {
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE_FIELD,
} from '@platform/constants/code-language';
import {
  CONTENT_FIELD_KIND,
  type TContentFieldKind,
} from '@platform/constants/content-editor';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import {
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { findContentType, type TField } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

const { CODE, TABLE } = PORTABLE_TEXT_BLOCK_TYPE;

const findObjectField = (
  typeName: string,
  fieldName: string,
): TMaybeUndefined<TField> => {
  const type = findContentType(typeName);

  return type?.kind === CONTENT_TYPE_KIND.OBJECT
    ? type.fields.find(({ name }) => name === fieldName)
    : undefined;
};

const INSERT_FIELDS: readonly [string, string, TContentFieldKind][] = [
  [TABLE, RICH_TEXT_TABLE_FIELD.ROWS, CONTENT_FIELD_KIND.TABLE],
  [CODE, CODE_LANGUAGE_FIELD, CONTENT_FIELD_KIND.CODE_LANGUAGE],
  [CODE, CODE_HIGHLIGHTED_LINES_FIELD, CONTENT_FIELD_KIND.HIGHLIGHTED_LINES],
];

const INSERT_FIELD_KINDS = new Map<TField, TContentFieldKind>(
  INSERT_FIELDS.flatMap(([typeName, fieldName, kind]) => {
    const field = findObjectField(typeName, fieldName);

    return field ? [[field, kind] as const] : [];
  }),
);

export const toInsertFieldKind = (
  field: TField,
): TMaybeUndefined<TContentFieldKind> => INSERT_FIELD_KINDS.get(field);
