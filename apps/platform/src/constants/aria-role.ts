import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';

export const ARIA_ROLE = {
  REGION: 'region',
  TABLE: 'table',
  ROWGROUP: 'rowgroup',
  ROW: 'row',
  CELL: 'cell',
  STATUS: 'status',
  SEARCH: TEXT_INPUT_TYPE.SEARCH,
} as const;
