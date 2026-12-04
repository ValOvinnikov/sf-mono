import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_LANGUAGE_SEARCH_PARAM = {
  LANGUAGE: 'language',
} as const;

export const TRANSLATION_STATE = {
  MISSING: 'MISSING',
  IN_TRASH: 'IN_TRASH',
  BEING_ADDED: 'BEING_ADDED',
} as const;

export type TTranslationState = TValueOf<typeof TRANSLATION_STATE>;
