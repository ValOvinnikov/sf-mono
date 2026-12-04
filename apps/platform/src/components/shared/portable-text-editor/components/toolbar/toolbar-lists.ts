import { RICH_TEXT_LIST } from '@shinefold/config/constants';

export const TOOLBAR_LISTS = [
  {
    listItem: RICH_TEXT_LIST.BULLET,
    labelKey: 'bulletList',
    longFormRowLabelKey: 'listToggle',
    isInLongFormMoreMenu: false,
  },
  {
    listItem: RICH_TEXT_LIST.NUMBER,
    labelKey: 'numberedList',
    longFormRowLabelKey: 'numberedList',
    isInLongFormMoreMenu: true,
  },
] as const;

export type TToolbarList = (typeof TOOLBAR_LISTS)[number];
