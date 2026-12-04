import type { TValueOf } from '@shinefold/config/utils';

export const AI_ASSISTANCE_MODE = {
  AUTOMATIC: 'AUTOMATIC',
  ON_REQUEST: 'ON_REQUEST',
  OFF: 'OFF',
} as const;

export type TAiAssistanceMode = TValueOf<typeof AI_ASSISTANCE_MODE>;

export const AI_ASSIST_FIELD = {
  INTRODUCTION: 'INTRODUCTION',
  META_TITLE: 'META_TITLE',
  META_DESCRIPTION: 'META_DESCRIPTION',
  SOCIAL_TITLE: 'SOCIAL_TITLE',
  SOCIAL_DESCRIPTION: 'SOCIAL_DESCRIPTION',
  TOPIC: 'TOPIC',
  TAGS: 'TAGS',
  IMAGE_ALT: 'IMAGE_ALT',
} as const;

export type TAiAssistField = TValueOf<typeof AI_ASSIST_FIELD>;
