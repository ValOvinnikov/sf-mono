import {
  mockTable,
  mockTableRow,
} from '@platform/testing/content-editor/rich-text-table-fixtures';

import { readTable } from './table-read';
import {
  buildTable,
  cellPositionsOf,
  columnCountOf,
  deleteColumn,
  deleteRow,
  insertColumn,
  insertRow,
  setCellValue,
} from './table-rows';

const rowsOf = (columns: number, rows: number) =>
  readTable(mockTable(columns, rows)).rows;

const keysOf = (items: readonly { _key: string }[] = []) =>
  items.map(({ _key }) => _key);

describe('table rows', () => {
  const rows = rowsOf(2, 2);
  const [first, second] = rows;

  it('builds three columns by three rows with a header row', () => {
    const table = buildTable();

    expect(table.headerRows).toBe(1);
    expect(columnCountOf(readTable(table).rows)).toBe(3);
    expect(table.rows).toHaveLength(3);
  });

  it('adds a row of every column at the place asked', () => {
    const next = insertRow(rows, 1);

    expect(keysOf(next)).toEqual([
      first?._key,
      expect.any(String),
      second?._key,
    ]);
    expect(next[1]?.cells).toHaveLength(2);
  });

  it('adds a cell to every row at the column asked', () => {
    const next = insertColumn(rows, 0);

    expect(next.map(({ cells }) => keysOf(cells).slice(1))).toEqual(
      rows.map(({ cells }) => keysOf(cells)),
    );
  });

  it('deletes the row and the column asked', () => {
    expect(keysOf(deleteRow(rows, 0))).toEqual([second?._key]);
    expect(deleteColumn(rows, 1).map(({ cells }) => keysOf(cells))).toEqual(
      rows.map(({ cells }) => keysOf(cells).slice(0, 1)),
    );
  });

  it('fills short rows to the widest and steps through the cells row by row', () => {
    const ragged = readTable(
      mockTable(3, 2, 1, [mockTableRow(3), mockTableRow(1)]),
    ).rows;

    expect(columnCountOf(ragged)).toBe(3);
    expect(cellPositionsOf(ragged)).toEqual([
      { row: 0, column: 0 },
      { row: 0, column: 1 },
      { row: 0, column: 2 },
      { row: 1, column: 0 },
      { row: 1, column: 1 },
      { row: 1, column: 2 },
    ]);
  });

  it('gives the cells it fills in the same keys on every read', () => {
    const table = mockTable(3, 2, 1, [mockTableRow(3), mockTableRow(1)]);

    expect(readTable(table).rows).toEqual(readTable(table).rows);
  });

  it('writes a value into one cell only', () => {
    const value: unknown[] = [];
    const next = setCellValue(rows, { row: 1, column: 0 }, value);

    expect(next[1]?.cells?.[0]?.value).toBe(value);
    expect(next[0]).toBe(first);
    expect(next[1]?.cells?.[1]).toBe(second?.cells?.[1]);
  });
});
