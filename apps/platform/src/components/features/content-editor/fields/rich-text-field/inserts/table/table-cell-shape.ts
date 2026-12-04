import { readRichTextShape } from '@platform/components/features/content-editor/fields/rich-text-field/to-editor-schema';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import {
  CONTENT_TYPE_KIND,
  FIELD_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TField,
  type TNamedField,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

const { ROWS, CELLS, VALUE } = RICH_TEXT_TABLE_FIELD;

const memberFields = (
  field: TMaybeUndefined<TField>,
): readonly TNamedField[] => {
  if (field?.kind === FIELD_KIND.ARRAY) return memberFields(field.of[0]);

  return field?.kind === FIELD_KIND.OBJECT ? field.fields : [];
};

const fieldNamed = (fields: readonly TNamedField[], name: string) =>
  fields.find((field) => field.name === name);

const readTableCellShape = (): TRichTextShape => {
  const table = findContentType(PORTABLE_TEXT_BLOCK_TYPE.TABLE);
  const tableFields =
    table?.kind === CONTENT_TYPE_KIND.OBJECT ? table.fields : [];
  const rowFields = memberFields(fieldNamed(tableFields, ROWS));
  const cellFields = memberFields(fieldNamed(rowFields, CELLS));
  const value = fieldNamed(cellFields, VALUE);
  const shape = value && readRichTextShape(value);

  if (!shape) throw new Error('The table type has no rich-text cell value');

  return shape;
};

export const TABLE_CELL_SHAPE = readTableCellShape();
