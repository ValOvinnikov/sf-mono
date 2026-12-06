import { POST_PAGE_TYPE, TRANSLATED_PAGES } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const ADDED_PAGE_TYPE = 'page_landing';

export const LOCKED_PAGE_TYPE = 'page_cookieStatement';

export const PAGE_TREE_GROUP = {
  SITE: 'SITE',
  ADDED: 'ADDED',
  LEGAL: 'LEGAL',
} as const;

export const PAGE_TREE_TYPES = TRANSLATED_PAGES.filter(
  ({ type }) => type !== POST_PAGE_TYPE,
).map(({ type }) => type);

export const SUB_PAGE_BATCH_MAX = 50;

export const PAGE_TREE_SORT = {
  UPDATED: 'UPDATED',
  TITLE: 'TITLE',
} as const;

export type TPageTreeSort = TValueOf<typeof PAGE_TREE_SORT>;

export type TPageTreeGroup = TValueOf<typeof PAGE_TREE_GROUP>;

export const PAGE_TREE_PAGE_SIZE = 25;

export const PAGE_PATH_SEPARATOR = ' › ';

export const PAGE_TREE_GROUP_COOKIE = 'platform-page-tree-group';

export const PAGE_TREE_OPEN_STORAGE_PREFIX = 'platform.page-tree-open.v1';

export const PAGE_TREE_FIND_INPUT_ID = 'page-tree-find-input';

export const PAGE_TREE_TOOLBAR_TEST_ID = 'page-tree-toolbar';

export const PAGE_TREE_FOOTER_TEST_ID = 'page-tree-footer';
