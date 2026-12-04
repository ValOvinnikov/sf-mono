import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_REVERT_REFUSAL = {
  ARCHIVED: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
  NOT_FOUND: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
  CHANGED_ELSEWHERE: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
  ALWAYS_PUBLISHED: 'ALWAYS_PUBLISHED',
} as const;

export type TContentRevertRefusal = TValueOf<typeof CONTENT_REVERT_REFUSAL>;

export const CONTENT_REVERT = {
  UNPUBLISH: 'UNPUBLISH',
  DISCARD: 'DISCARD',
} as const;

export type TContentRevert = TValueOf<typeof CONTENT_REVERT>;

export const CONTENT_REVERT_COPY = {
  ...CONTENT_REVERT,
  CANCEL_SCHEDULE: 'CANCEL_SCHEDULE',
} as const;

export type TContentRevertCopy = TValueOf<typeof CONTENT_REVERT_COPY>;
