import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_PUBLISH_REFUSAL = {
  ARCHIVED: 'ARCHIVED',
  NOT_FOUND: 'NOT_FOUND',
  CHANGED_ELSEWHERE: 'CHANGED_ELSEWHERE',
  NOTHING_TO_PUBLISH: 'NOTHING_TO_PUBLISH',
} as const;

export type TContentPublishRefusal = TValueOf<typeof CONTENT_PUBLISH_REFUSAL>;
