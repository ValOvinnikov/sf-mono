import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_COPY = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
} as const;

export type TContentCopy = TValueOf<typeof CONTENT_COPY>;
