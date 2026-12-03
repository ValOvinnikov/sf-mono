import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { DAY_MS } from '@shinefold/db/constants';

export const trashDaysLeft = (deletedAt: Date, now: Date): number =>
  Math.max(
    0,
    Math.ceil(
      (deletedAt.getTime() + CONTENT_TRASH_KEPT_DAYS * DAY_MS - now.getTime()) /
        DAY_MS,
    ),
  );
