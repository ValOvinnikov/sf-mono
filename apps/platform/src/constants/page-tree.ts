import { POST_PAGE_TYPE, TRANSLATED_PAGES } from '@shinefold/config/constants';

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
