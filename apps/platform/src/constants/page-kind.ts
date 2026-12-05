import type { TValueOf } from '@shinefold/config/utils';

export const PAGE_KIND = {
  HOME: 'HOME',
  PAGE: 'PAGE',
  GUIDE: 'GUIDE',
  PARENT_PAGE: 'PARENT_PAGE',
  BLOG: 'BLOG',
  POST: 'POST',
  TOPICS: 'TOPICS',
  TOPIC: 'TOPIC',
  TAGS: 'TAGS',
  TAG: 'TAG',
  LEGAL: 'LEGAL',
  PRIVACY: 'PRIVACY',
  COOKIES: 'COOKIES',
} as const;

export type TPageKind = TValueOf<typeof PAGE_KIND>;
