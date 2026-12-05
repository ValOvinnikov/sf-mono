import type { TValueOf } from '@shinefold/config/utils';

export const ICON_TEST_ID = 'icon';

export const ICON_SIZE = {
  XXXS: 'XXXS',
  XXS: 'XXS',
  XS: 'XS',
  SM: 'SM',
  MD: 'MD',
  LG: 'LG',
  XL: 'XL',
  XXL: 'XXL',
  XXXL: 'XXXL',
} as const;

export const ICON_STROKE_WIDTH = {
  CONTROL: 1.8,
  STATUS_LINE: 2.2,
  CHIP_TICK: 2.4,
  CHIP_ERROR: 2.5,
  RAIL_BADGE: 2.6,
  RADIO_TICK: 3,
} as const;

export const PLATFORM_ICONS = {
  LIST_BULLET: 'LIST_BULLET',
  LIST_NUMBERED: 'LIST_NUMBERED',
} as const;

export const ICON_SOLO_LOOK = {
  TILE: 'TILE',
  BAR: 'BAR',
  PLAIN: 'PLAIN',
  PLAIN_IN_STACKED_ROW: 'PLAIN_IN_STACKED_ROW',
  COMPACT: 'COMPACT',
} as const;

export type TIconSoloLook = TValueOf<typeof ICON_SOLO_LOOK>;
