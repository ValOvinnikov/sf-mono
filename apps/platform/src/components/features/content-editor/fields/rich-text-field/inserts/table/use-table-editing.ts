'use client';

import { RICH_TEXT_TABLE_MAX_COLUMNS } from '@platform/constants/rich-text-table';
import type { TMaybeUndefined } from '@shinefold/config/types';
import {
  hasArrayGotItems,
  hasArrayGotMultipleItems,
} from '@shinefold/utils/primitives';

import { readHeaderRows, readTableRows } from './table-read';
import {
  cellPositionsOf,
  columnCountOf,
  deleteColumn,
  deleteRow,
  insertColumn,
  insertRow,
  isSamePosition,
  setCellValue,
  type TTableCellPosition,
  type TTableRow,
} from './table-rows';
import { useTableSelection } from './use-table-selection';

type TTableEditingScope = {
  value: unknown;
  headerValue: unknown;
  editorId: string;
  isReadOnly: boolean;
  setRows: (rows: TTableRow[]) => void;
  setHeaderRows: (headerRows: number) => void;
};

export const useTableEditing = ({
  value,
  headerValue,
  editorId,
  isReadOnly,
  setRows,
  setHeaderRows,
}: TTableEditingScope) => {
  const rows = readTableRows(value);
  const headerRows = readHeaderRows(headerValue);
  const positions = cellPositionsOf(rows);
  const { selected, isSelectedFocused, select, setSelected } =
    useTableSelection(positions);
  const columnCount = columnCountOf(rows);
  const canAddColumn = columnCount < RICH_TEXT_TABLE_MAX_COLUMNS;

  const write = (
    next: TTableRow[],
    nextSelected: TMaybeUndefined<TTableCellPosition>,
  ) => {
    setRows(next);
    setSelected(hasArrayGotItems(next) ? nextSelected : undefined);
  };

  const edit =
    (
      change: (
        position: TTableCellPosition,
      ) => [TTableRow[], TTableCellPosition],
    ) =>
    () => {
      if (selected) write(...change(selected));
    };

  return {
    editorId,
    isReadOnly,
    rows,
    headerRows,
    columnCount,
    selected,
    isSelectedFocused,
    canAddColumn,
    canDeleteRow: hasArrayGotMultipleItems(rows),
    canDeleteColumn: columnCount > 1,
    select,
    step: (from: TTableCellPosition, offset: number): boolean => {
      const index = positions.findIndex((position) =>
        isSamePosition(position, from),
      );
      const next = positions[index + offset];

      if (next) select(next);

      return Boolean(next);
    },
    setCell: (position: TTableCellPosition, value: readonly unknown[]) =>
      setRows(setCellValue(rows, position, value)),
    setHasHeader: (hasHeader: boolean) => setHeaderRows(hasHeader ? 1 : 0),
    rowAbove: edit(({ row, column }) => [
      insertRow(rows, row),
      { row: row + 1, column },
    ]),
    rowBelow: () =>
      selected
        ? write(insertRow(rows, selected.row + 1), selected)
        : write(insertRow(rows, rows.length), { row: rows.length, column: 0 }),
    columnLeft: edit(({ row, column }) => [
      insertColumn(rows, column),
      { row, column: column + 1 },
    ]),
    columnRight: edit((position) => [
      insertColumn(rows, position.column + 1),
      position,
    ]),
    deleteRow: edit(({ row, column }) => [
      deleteRow(rows, row),
      { row: Math.min(row, rows.length - 2), column },
    ]),
    deleteColumn: edit(({ row, column }) => [
      deleteColumn(rows, column),
      { row, column: Math.min(column, columnCount - 2) },
    ]),
  };
};

export type TTableEditing = ReturnType<typeof useTableEditing>;
