import { KEY } from '@platform/constants/keyboard';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const arrowKeyIndex = (
  key: string,
  current: number,
  count: number,
  hasVerticalArrows: boolean,
): TMaybeUndefined<number> => {
  switch (key) {
    case KEY.ARROW_RIGHT:
      return (current + 1) % count;
    case KEY.ARROW_LEFT:
      return (current - 1 + count) % count;
    case KEY.ARROW_DOWN:
      return hasVerticalArrows ? (current + 1) % count : undefined;
    case KEY.ARROW_UP:
      return hasVerticalArrows ? (current - 1 + count) % count : undefined;
    case KEY.HOME:
      return 0;
    case KEY.END:
      return count - 1;
    default:
      return undefined;
  }
};
