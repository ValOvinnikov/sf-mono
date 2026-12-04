import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { CONTENT_PERMISSION_REFUSAL } from '@platform/constants/content-permissions';
import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_PUBLISH_REFUSAL = {
  ARCHIVED: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
  NOT_FOUND: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
  CHANGED_ELSEWHERE: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
  NOTHING_TO_PUBLISH: 'NOTHING_TO_PUBLISH',
  READ_ONLY: CONTENT_DRAFT_SAVE_REFUSAL.READ_ONLY,
  OWNER_ONLY: CONTENT_PERMISSION_REFUSAL.OWNER_ONLY,
} as const;

export type TContentPublishRefusal = TValueOf<typeof CONTENT_PUBLISH_REFUSAL>;
