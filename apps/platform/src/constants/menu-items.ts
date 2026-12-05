import { SOCIAL_PROFILE_TYPE } from '@platform/utils/menu-items/footer-fields';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const MENU_LINK_DESTINATION = {
  SITE_PAGE: 'SITE_PAGE',
  WEB_ADDRESS: 'WEB_ADDRESS',
  DELETED_PAGE: 'DELETED_PAGE',
  NOT_SET: 'NOT_SET',
} as const;

export const MENU_ENTRY_LIST_SHAPE = {
  MENU: 'MENU',
  SUB_ITEMS: 'SUB_ITEMS',
  SINGLE: 'SINGLE',
  SOCIAL: 'SOCIAL',
  FINE_PRINT: 'FINE_PRINT',
} as const;

export type TMenuEntryListShape = TValueOf<typeof MENU_ENTRY_LIST_SHAPE>;

export const MENU_ENTRY_ADD_TYPE = {
  [MENU_ENTRY_LIST_SHAPE.MENU]: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [MENU_ENTRY_LIST_SHAPE.SUB_ITEMS]: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [MENU_ENTRY_LIST_SHAPE.SINGLE]: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [MENU_ENTRY_LIST_SHAPE.SOCIAL]: SOCIAL_PROFILE_TYPE,
  [MENU_ENTRY_LIST_SHAPE.FINE_PRINT]: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
} as const satisfies Record<TMenuEntryListShape, string>;
