import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_COPY = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;

export type TContentCopy = TValueOf<typeof CONTENT_COPY>;

export const CONTENT_SOURCE = {
  SANITY: 'SANITY',
  POSTGRES: 'POSTGRES',
} as const;

export type TContentSource = TValueOf<typeof CONTENT_SOURCE>;

export const POST_SUMMARY_FIELD = 'postTakeaways';
