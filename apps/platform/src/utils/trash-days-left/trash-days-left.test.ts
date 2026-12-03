import { CONTENT_TRASH_KEPT_DAYS } from '@shinefold/config/constants';
import { DAY_MS } from '@shinefold/db/constants';

import { trashDaysLeft } from './trash-days-left';

const NOW = new Date('2026-12-03T12:00:00.000Z');
const daysAgo = (days: number) => new Date(NOW.getTime() - days * DAY_MS);

describe(trashDaysLeft, () => {
  it('keeps an item deleted just now for the whole period', () => {
    expect(trashDaysLeft(NOW, NOW)).toBe(CONTENT_TRASH_KEPT_DAYS);
  });

  it('counts a part day as a whole one', () => {
    expect(trashDaysLeft(new Date(NOW.getTime() - DAY_MS / 2), NOW)).toBe(
      CONTENT_TRASH_KEPT_DAYS,
    );
  });

  it('counts down as days pass', () => {
    expect(trashDaysLeft(daysAgo(CONTENT_TRASH_KEPT_DAYS - 2), NOW)).toBe(2);
  });

  it('never goes below zero for an overdue item', () => {
    expect(trashDaysLeft(daysAgo(CONTENT_TRASH_KEPT_DAYS + 5), NOW)).toBe(0);
  });
});
