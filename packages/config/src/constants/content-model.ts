import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_TYPE_KIND = {
  DOCUMENT: 'DOCUMENT',
  OBJECT: 'OBJECT',
  RICH_TEXT: 'RICH_TEXT',
} as const;

export type TContentTypeKind = TValueOf<typeof CONTENT_TYPE_KIND>;

export const FIELD_KIND = {
  STRING: 'STRING',
  TEXT: 'TEXT',
  NUMBER: 'NUMBER',
  BOOLEAN: 'BOOLEAN',
  SLUG: 'SLUG',
  URL: 'URL',
  DATETIME: 'DATETIME',
  REFERENCE: 'REFERENCE',
  ARRAY: 'ARRAY',
  OBJECT: 'OBJECT',
  NAMED: 'NAMED',
  IMAGE: 'IMAGE',
  CODE: 'CODE',
  RICH_TEXT: 'RICH_TEXT',
  LOCALIZED: 'LOCALIZED',
} as const;

export type TFieldKind = TValueOf<typeof FIELD_KIND>;

export const DOCUMENT_KIND = {
  SINGLETON: 'SINGLETON',
  ONE_PER_LANGUAGE: 'ONE_PER_LANGUAGE',
  MANY_PER_LANGUAGE: 'MANY_PER_LANGUAGE',
  SHARED: 'SHARED',
} as const;

export type TDocumentKind = TValueOf<typeof DOCUMENT_KIND>;

export const FIELD_GROUP = {
  CONTENT: 'CONTENT',
  APPEARANCE: 'APPEARANCE',
} as const;

export type TFieldGroup = TValueOf<typeof FIELD_GROUP>;

export const FIELD_DISPLAY = {
  DROPDOWN: 'DROPDOWN',
  RADIO: 'RADIO',
  SEGMENTED: 'SEGMENTED',
  TILES: 'TILES',
} as const;

export type TFieldDisplay = TValueOf<typeof FIELD_DISPLAY>;

export const RULE_LEVEL = {
  ERROR: 'ERROR',
  WARNING: 'WARNING',
} as const;

export type TRuleLevel = TValueOf<typeof RULE_LEVEL>;

export const MODULE_KIND = {
  HEROES: 'HEROES',
  EXPLAINERS: 'EXPLAINERS',
  PROOF: 'PROOF',
  CONVERSION: 'CONVERSION',
  POSTS: 'POSTS',
} as const;

export type TContentModuleKind = TValueOf<typeof MODULE_KIND>;

export const REFERENCE_FILTER = {
  PUBLISHED_POST: 'PUBLISHED_POST',
  ENTITLED_MODULE: 'ENTITLED_MODULE',
  ONE_PAGE_PER_TRANSLATION_GROUP: 'ONE_PAGE_PER_TRANSLATION_GROUP',
  OTHER_PAGE_IN_SAME_LANGUAGE: 'OTHER_PAGE_IN_SAME_LANGUAGE',
} as const;

export type TReferenceFilter = TValueOf<typeof REFERENCE_FILTER>;
