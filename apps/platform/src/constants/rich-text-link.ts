import type { TValueOf } from '@shinefold/config/utils';

export const RICH_TEXT_LINK_TARGET = {
  PAGE: 'PAGE',
  SAVED: 'SAVED',
  ADDRESS: 'ADDRESS',
} as const;

export type TRichTextLinkTarget = TValueOf<typeof RICH_TEXT_LINK_TARGET>;

export const RICH_TEXT_LINK_HEALTH = {
  LIVE: 'LIVE',
  LINK_DELETED: 'LINK_DELETED',
  PAGE_DELETED: 'PAGE_DELETED',
} as const;

export type TRichTextLinkHealth = TValueOf<typeof RICH_TEXT_LINK_HEALTH>;

export const RICH_TEXT_LINK_TEST_ID = 'rich-text-link';

export const RICH_TEXT_LINK_CARD_OPEN_DELAY_MS = 400;

export const RICH_TEXT_LINK_CARD_CLOSE_DELAY_MS = 200;

export const RICH_TEXT_LINK_ADDRESS_TAIL_LENGTH = 16;
