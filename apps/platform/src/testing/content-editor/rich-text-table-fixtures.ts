import { faker } from '@faker-js/faker';
import {
  RICH_TEXT_TABLE_FIELD,
  RICH_TEXT_TABLE_MEMBER_TYPE,
} from '@platform/constants/rich-text-table';
import {
  mockBlockObject,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { times } from 'remeda';

const { HEADER_ROWS, ROWS, CELLS, VALUE } = RICH_TEXT_TABLE_FIELD;

export const mockTableCell = (
  text = faker.lorem.word(),
  marks: string[] = [],
) =>
  mockBlockObject(RICH_TEXT_TABLE_MEMBER_TYPE.CELL, {
    [VALUE]: [mockTextBlock({ text, marks })],
  });

export const mockTableRow = (
  columns: number,
  cells = times(columns, () => mockTableCell()),
) => mockBlockObject(RICH_TEXT_TABLE_MEMBER_TYPE.ROW, { [CELLS]: cells });

export const mockTable = (
  columns: number,
  rows: number,
  headerRows = 1,
  tableRows = times(rows, () => mockTableRow(columns)),
) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.TABLE, {
    [HEADER_ROWS]: headerRows,
    [ROWS]: tableRows,
  });
