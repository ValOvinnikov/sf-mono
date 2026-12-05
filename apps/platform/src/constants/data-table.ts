import type { TValueOf } from '@shinefold/config/utils';

export const DATA_TABLE_COLUMN = {
  ACTIONS: 'ACTIONS',
} as const;

export const DATA_TABLE_PHONE_ROLE = {
  TITLE: 'TITLE',
  DETAIL: 'DETAIL',
  ACTION: 'ACTION',
  HIDDEN: 'HIDDEN',
} as const;

export type TDataTablePhoneRole = TValueOf<typeof DATA_TABLE_PHONE_ROLE>;

export const DATA_TABLE_STACKING = {
  ROWS: 'ROWS',
  LINKED_ROWS: 'LINKED_ROWS',
} as const;

export type TDataTableStacking = TValueOf<typeof DATA_TABLE_STACKING>;

export const DATA_TABLE_SHELL_ROWS_TEST_ID = 'data-table-shell-rows';

export const TABLE_HEADER_SCOPE = {
  ROW: 'row',
} as const;
