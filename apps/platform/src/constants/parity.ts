import type { TValueOf } from '@shinefold/config/utils';

export const PARITY_NAME_ATTRIBUTE = 'data-parity';

export const PARITY_ROOT_ATTRIBUTE = 'data-parity-root';

export const PARITY_ANCHOR_ATTRIBUTE = 'data-parity-anchor';

export const PARITY_LENGTH_TOLERANCE_PX = 1;

export const PARITY_BOARD = {
  AI_MARK: 'AI_MARK',
  AI_PUBLISH: 'AI_PUBLISH',
  MAIN: 'MAIN',
  MEDIA: 'MEDIA',
  MODULES: 'MODULES',
  MORE: 'MORE',
  PAGE_EDITOR: 'PAGE_EDITOR',
  PAGE_GLYPHS: 'PAGE_GLYPHS',
  PAGE_PHONE: 'PAGE_PHONE',
  PAGES: 'PAGES',
  POST_EDITOR: 'POST_EDITOR',
  TEMPLATE_EDITOR: 'TEMPLATE_EDITOR',
  TEMPLATE_FLOWS: 'TEMPLATE_FLOWS',
  TEMPLATES: 'TEMPLATES',
} as const;

export type TParityBoard = TValueOf<typeof PARITY_BOARD>;

export const MEDIA_BOARD_PARITY_NAME = {
  PAGE_TITLE: 'page-title',
  UPLOAD_BUTTON: 'upload-button',
  STORAGE_METER: 'storage-meter',
  DROP_TILE: 'drop-tile',
  DROP_TILE_ICON: 'drop-tile-icon',
  DROP_TILE_TITLE: 'drop-tile-title',
  DROP_TILE_LIMIT: 'drop-tile-limit',
  IMAGE_TILE: 'image-tile',
  IMAGE_NAME: 'image-name',
  SELECTED_TILE: 'selected-tile',
  FOCAL_POINT: 'focal-point',
  CROP_PREVIEWS: 'crop-previews',
  ALT_TEXT: 'alt-text',
} as const;

export const MEDIA_BOARD_GRID_ANCHOR = 'image-grid';

export const AI_MARK_BOARD_PARITY_NAME = {
  MARK_TEXT: 'mark-text',
  MARK_BRAND: 'mark-brand',
  MARK_ON_DARK: 'mark-on-dark',
  MARK_14: 'mark-14',
  MARK_16: 'mark-16',
  MARK_20: 'mark-20',
  MARK_24: 'mark-24',
  MARK_48: 'mark-48',
  SPINNER_14: 'spinner-14',
  SPINNER_18: 'spinner-18',
  SPINNER_24: 'spinner-24',
} as const;

export const AI_PUBLISH_BOARD_PARITY_NAME = {
  MODE_AUTOMATIC: 'mode-automatic',
  MODE_ON_REQUEST: 'mode-on-request',
  MODE_OFF: 'mode-off',
  ASSIST_COUNT: 'assist-count',
} as const;

export const AI_PUBLISH_BOARD_SETTING_ANCHOR = 'setting-card';

export const PAGE_EDITOR_BOARD_PARITY_NAME = {
  MISSING_TRANSLATION_NOTE: 'missing-translation-note',
} as const;

export const PAGE_GLYPHS_BOARD_PARITY_NAME = {
  PAGE_ICON: 'page-icon',
  SECTION_ROW_ICON: 'section-row-icon',
  PAGE_OPTION_ICON: 'page-option-icon',
} as const;

export const PAGE_EDITOR_BOARD_FIELD_ANCHOR = 'button-label';

const PARITY_BOARD_DIRECTORY = 'docs/design-reference/content-editor';

export const PARITY_BOARD_PATH = {
  [PARITY_BOARD.AI_MARK]: `${PARITY_BOARD_DIRECTORY}/AiMark.html`,
  [PARITY_BOARD.AI_PUBLISH]: `${PARITY_BOARD_DIRECTORY}/AiPublish.html`,
  [PARITY_BOARD.MAIN]: `${PARITY_BOARD_DIRECTORY}/Main.html`,
  [PARITY_BOARD.MEDIA]: `${PARITY_BOARD_DIRECTORY}/Media.html`,
  [PARITY_BOARD.MODULES]: `${PARITY_BOARD_DIRECTORY}/Modules.html`,
  [PARITY_BOARD.MORE]: `${PARITY_BOARD_DIRECTORY}/More.html`,
  [PARITY_BOARD.PAGE_EDITOR]: `${PARITY_BOARD_DIRECTORY}/PageEditor.html`,
  [PARITY_BOARD.PAGE_GLYPHS]: `${PARITY_BOARD_DIRECTORY}/PageGlyphs.html`,
  [PARITY_BOARD.PAGE_PHONE]: `${PARITY_BOARD_DIRECTORY}/PagePhone.html`,
  [PARITY_BOARD.PAGES]: `${PARITY_BOARD_DIRECTORY}/Pages.html`,
  [PARITY_BOARD.POST_EDITOR]: `${PARITY_BOARD_DIRECTORY}/PostEditor.html`,
  [PARITY_BOARD.TEMPLATE_EDITOR]: `${PARITY_BOARD_DIRECTORY}/TemplateEditor.html`,
  [PARITY_BOARD.TEMPLATE_FLOWS]: `${PARITY_BOARD_DIRECTORY}/TemplateFlows.html`,
  [PARITY_BOARD.TEMPLATES]: `${PARITY_BOARD_DIRECTORY}/Templates.html`,
} as const satisfies Record<TParityBoard, string>;

export const PARITY_PRESENCE_PROPERTY = 'element';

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

export const PARITY_WIDTH_PROPERTIES = ['left', 'width'] as const;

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
