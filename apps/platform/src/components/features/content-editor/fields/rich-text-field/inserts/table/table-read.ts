import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import { readMembers, readObject } from '@shinefold/config/content-model';
import { isNumber, times } from 'remeda';

import {
  columnCountOf,
  cellWithKey,
  type TTableCell,
  type TTableRow,
} from './table-rows';

const { HEADER_ROWS, ROWS, CELLS, VALUE } = RICH_TEXT_TABLE_FIELD;

const readCell = (member: unknown): TTableCell => {
  const cell = readObject(member);

  return {
    ...cell,
    _key: readText(cell._key),
    value: readMembers(cell[VALUE]),
  };
};

const readRow = (member: unknown): TTableRow => {
  const row = readObject(member);

  return {
    ...row,
    _key: readText(row._key),
    cells: readMembers(row[CELLS]).map(readCell),
  };
};

const padRow = (row: TTableRow, columns: number): TTableRow => ({
  ...row,
  cells: [
    ...row.cells,
    ...times(Math.max(0, columns - row.cells.length), (index) =>
      cellWithKey(`${row._key}-${row.cells.length + index}`),
    ),
  ],
});

export const readTable = (member: unknown) => {
  const table = readObject(member);
  const headerRows = table[HEADER_ROWS];
  const read = readMembers(table[ROWS]).map(readRow);
  const columns = Math.max(1, columnCountOf(read));

  return {
    headerRows: isNumber(headerRows) ? headerRows : 0,
    rows: read.map((row) => padRow(row, columns)),
  };
};
