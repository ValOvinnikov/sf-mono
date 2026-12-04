import {
  NEW_RICH_TEXT_TABLE_COLUMNS,
  NEW_RICH_TEXT_TABLE_ROWS,
  RICH_TEXT_TABLE_MEMBER_TYPE,
} from '@platform/constants/rich-text-table';
import { keyGenerator } from '@portabletext/editor';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import type { Table } from '@shinefold/config/content-model/generated/content-types';
import { splice, times } from 'remeda';

export type TTableCell = TContentValue & {
  _key: string;
  value: readonly unknown[];
};

export type TTableRow = TContentValue & {
  _key: string;
  cells: readonly TTableCell[];
};

export type TTableCellPosition = { row: number; column: number };

export const isSamePosition = (
  a: TTableCellPosition,
  b: TTableCellPosition,
): boolean => a.row === b.row && a.column === b.column;

export const cellWithKey = (key: string) => ({
  _type: RICH_TEXT_TABLE_MEMBER_TYPE.CELL,
  _key: key,
  value: [],
});

const newCell = () => cellWithKey(keyGenerator());

const newRow = (columns: number) => ({
  _type: RICH_TEXT_TABLE_MEMBER_TYPE.ROW,
  _key: keyGenerator(),
  cells: times(columns, newCell),
});

export const buildTable = (): Table => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.TABLE,
  headerRows: 1,
  rows: times(NEW_RICH_TEXT_TABLE_ROWS, () =>
    newRow(NEW_RICH_TEXT_TABLE_COLUMNS),
  ),
});

export const columnCountOf = (rows: readonly TTableRow[]): number =>
  Math.max(0, ...rows.map(({ cells }) => cells.length));

export const insertRow = (
  rows: readonly TTableRow[],
  index: number,
): TTableRow[] =>
  splice(rows, index, 0, [newRow(Math.max(1, columnCountOf(rows)))]);

export const insertColumn = (
  rows: readonly TTableRow[],
  index: number,
): TTableRow[] =>
  rows.map((row) => ({
    ...row,
    cells: splice(row.cells, index, 0, [newCell()]),
  }));

export const deleteRow = (
  rows: readonly TTableRow[],
  index: number,
): TTableRow[] => splice(rows, index, 1, []);

export const deleteColumn = (
  rows: readonly TTableRow[],
  index: number,
): TTableRow[] =>
  rows.map((row) => ({ ...row, cells: splice(row.cells, index, 1, []) }));

export const setCellValue = (
  rows: readonly TTableRow[],
  { row, column }: TTableCellPosition,
  value: readonly unknown[],
): TTableRow[] =>
  rows.map((current, rowIndex) =>
    rowIndex === row
      ? {
          ...current,
          cells: current.cells.map((cell, columnIndex) =>
            columnIndex === column ? { ...cell, value } : cell,
          ),
        }
      : current,
  );

export const cellPositionsOf = (
  rows: readonly TTableRow[],
): TTableCellPosition[] =>
  rows.flatMap(({ cells }, row) => cells.map((_, column) => ({ row, column })));
