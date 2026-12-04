import { PLATFORM_ICONS } from '@platform/constants/icon';
import { RICH_TEXT_LIST } from '@shinefold/config/constants';

export const TOOLBAR_LISTS = [
  {
    listItem: RICH_TEXT_LIST.BULLET,
    labelKey: 'bulletList',
    icon: PLATFORM_ICONS.LIST_BULLET,
  },
  {
    listItem: RICH_TEXT_LIST.NUMBER,
    labelKey: 'numberedList',
    icon: PLATFORM_ICONS.LIST_NUMBERED,
  },
] as const;

export type TToolbarList = (typeof TOOLBAR_LISTS)[number];
