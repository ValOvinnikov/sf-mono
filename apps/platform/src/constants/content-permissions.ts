import type { TValueOf } from '@shinefold/config/utils';

export const CONTENT_ACTION = {
  CREATE: 'CREATE',
  DUPLICATE: 'DUPLICATE',
  EDIT: 'EDIT',
  PUBLISH: 'PUBLISH',
  UNPUBLISH: 'UNPUBLISH',
  DISCARD: 'DISCARD',
  MOVE_TO_TRASH: 'MOVE_TO_TRASH',
} as const;

export type TContentAction = TValueOf<typeof CONTENT_ACTION>;

export const PAGE_OWNER_ONLY_ACTIONS: readonly TContentAction[] = [
  CONTENT_ACTION.UNPUBLISH,
  CONTENT_ACTION.MOVE_TO_TRASH,
];

export const CONTENT_PERMISSION_REFUSAL = {
  OWNER_ONLY: 'OWNER_ONLY',
} as const;
