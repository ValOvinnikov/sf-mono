import type { TValueOf } from '@shinefold/config/utils';

export const PARITY_NAME_ATTRIBUTE = 'data-parity';

export const PARITY_ROOT_ATTRIBUTE = 'data-parity-root';

export const PARITY_LENGTH_TOLERANCE_PX = 1;

export const PARITY_BOARD = {
  MAIN: 'MAIN',
  MEDIA: 'MEDIA',
  MODULES: 'MODULES',
  MORE: 'MORE',
  PAGE_EDITOR: 'PAGE_EDITOR',
  PAGE_PHONE: 'PAGE_PHONE',
  PAGES: 'PAGES',
  POST_EDITOR: 'POST_EDITOR',
  TEMPLATES: 'TEMPLATES',
} as const;

export type TParityBoard = TValueOf<typeof PARITY_BOARD>;

export const PARITY_BOARD_FILE = {
  [PARITY_BOARD.MAIN]: 'Main.html',
  [PARITY_BOARD.MEDIA]: 'Media.html',
  [PARITY_BOARD.MODULES]: 'Modules.html',
  [PARITY_BOARD.MORE]: 'More.html',
  [PARITY_BOARD.PAGE_EDITOR]: 'PageEditor.html',
  [PARITY_BOARD.PAGE_PHONE]: 'PagePhone.html',
  [PARITY_BOARD.PAGES]: 'Pages.html',
  [PARITY_BOARD.POST_EDITOR]: 'PostEditor.html',
  [PARITY_BOARD.TEMPLATES]: 'Templates.html',
} as const satisfies Record<TParityBoard, string>;

export const PARITY_PRESENCE = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
} as const;

export const PARITY_GEOMETRY_PROPERTIES = [
  'left',
  'top',
  'width',
  'height',
] as const;

export const PARITY_STYLE_PROPERTIES = [
  'font-size',
  'font-weight',
  'line-height',
  'color',
  'background-color',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
] as const;
