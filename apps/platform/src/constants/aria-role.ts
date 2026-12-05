import { TEXT_INPUT_TYPE } from '@platform/constants/text-input';

export const ARIA_ROLE = {
  REGION: 'region',
  TABLE: 'table',
  ROWGROUP: 'rowgroup',
  ROW: 'row',
  ROWHEADER: 'rowheader',
  CELL: 'cell',
  STATUS: 'status',
  ALERT: 'alert',
  GROUP: 'group',
  LIST: 'list',
  RADIO: 'radio',
  SEARCH: TEXT_INPUT_TYPE.SEARCH,
} as const;
