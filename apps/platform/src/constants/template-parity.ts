const PAGE_TITLE_PARITY_NAME = 'page-title';

export const TEMPLATES_BOARD_PARITY_NAME = {
  PAGE_TITLE: PAGE_TITLE_PARITY_NAME,
  NEW_TEMPLATE_BUTTON: 'new-template-button',
  KIND_FILTER: 'kind-filter',
  SEARCH: 'search',
  TEMPLATE_ROW: 'template-row',
  TEMPLATE_NAME: 'template-name',
  TEMPLATE_KIND: 'template-kind',
  TEMPLATE_USED_BY: 'template-used-by',
  ROW_MENU_BUTTON: 'row-menu-button',
  ROW_MENU: 'row-menu',
  LIST_COUNT: 'list-count',
} as const;

export const TEMPLATE_FLOWS_BOARD_PARITY_NAME = {
  NEW_TEMPLATE_NAME: 'new-template-name',
  NEW_TEMPLATE_KIND: 'new-template-kind',
  NEW_TEMPLATE_START: 'new-template-start',
  DELETE_REFUSED_PAGES: 'delete-refused-pages',
  TEMPLATE_SELECT: 'template-select',
  TEMPLATE_OPTIONS: 'template-options',
  EDIT_TEMPLATE_LINK: 'edit-template-link',
} as const;

export const TEMPLATE_FLOWS_BOARD_ANCHOR = {
  NEW_TEMPLATE: 'new-template',
  DELETE_REFUSED: 'delete-refused',
  PAGE_TEMPLATE: 'page-template',
} as const;

export const TEMPLATE_EDITOR_BOARD_PARITY_NAME = {
  PAGE_TITLE: PAGE_TITLE_PARITY_NAME,
  NAME_FIELD: 'name-field',
  USED_BY: 'used-by',
  HERO_ROW: 'hero-row',
  PREVIEW_WITH: 'preview-with',
  PREVIEW_NOTE: 'preview-note',
} as const;
