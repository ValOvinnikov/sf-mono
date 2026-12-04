'use client';

import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import {
  RICH_TEXT_TABLE_FIELD,
  RICH_TEXT_TABLE_MAX_COLUMNS,
} from '@platform/constants/rich-text-table';
import type { TMaybeUndefined } from '@shinefold/config/types';
import {
  hasArrayGotItems,
  hasArrayGotMultipleItems,
} from '@shinefold/utils/primitives';
import { useEffect, useRef, useState } from 'react';

import { readTable } from './table-read';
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

const { ROWS, HEADER_ROWS } = RICH_TEXT_TABLE_FIELD;

type TTableEditingScope = Pick<
  TRichTextInsertFormProps,
  'member' | 'firstFieldId' | 'onChange'
>;

export const useTableEditing = ({
  member,
  firstFieldId,
  onChange,
}: TTableEditingScope) => {
  const { headerRows, rows } = readTable(member);
  const positions = cellPositionsOf(rows);
  const [chosen, setSelected] = useState<TMaybeUndefined<TTableCellPosition>>(
    positions[0],
  );
  const selected = positions.find(
    (position) => chosen && isSamePosition(position, chosen),
  );
  const shouldFocusRef = useRef(true);
  const columnCount = columnCountOf(rows);
  const canAddColumn = columnCount < RICH_TEXT_TABLE_MAX_COLUMNS;

  useEffect(() => {
    if (!shouldFocusRef.current || !selected) return;
    shouldFocusRef.current = false;
    document.getElementById(firstFieldId)?.focus();
  }, [selected, firstFieldId]);

  const select = (position: TTableCellPosition) => {
    shouldFocusRef.current = true;
    setSelected(position);
  };

  const write = (
    next: TTableRow[],
    nextSelected: TMaybeUndefined<TTableCellPosition>,
  ) => {
    onChange({ [ROWS]: next });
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
    editorId: firstFieldId,
    rows,
    headerRows,
    columnCount,
    selected,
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
      onChange({ [ROWS]: setCellValue(rows, position, value) }),
    setHasHeader: (hasHeader: boolean) =>
      onChange({ [HEADER_ROWS]: hasHeader ? 1 : 0 }),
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
