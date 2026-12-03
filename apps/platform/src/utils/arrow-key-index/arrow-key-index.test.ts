import { KEY } from '@platform/constants/keyboard';

import { arrowKeyIndex } from './arrow-key-index';

const COUNT = 3;
const LAST = COUNT - 1;

describe(arrowKeyIndex, () => {
  it.each([
    { key: KEY.ARROW_RIGHT, current: LAST, expected: 0 },
    { key: KEY.ARROW_LEFT, current: 0, expected: LAST },
    { key: KEY.HOME, current: LAST, expected: 0 },
    { key: KEY.END, current: 0, expected: LAST },
  ])('moves $key from $current to $expected, wrapping', (move) => {
    expect(arrowKeyIndex(move.key, move.current, COUNT, false)).toBe(
      move.expected,
    );
  });

  it.each([KEY.ARROW_DOWN, KEY.ARROW_UP])(
    'ignores %s unless vertical arrows move',
    (key) => {
      expect(arrowKeyIndex(key, 0, COUNT, false)).toBeUndefined();
    },
  );

  it('moves down a vertical list and wraps to the start', () => {
    expect(arrowKeyIndex(KEY.ARROW_DOWN, LAST, COUNT, true)).toBe(0);
  });

  it('ignores a key that does not move', () => {
    expect(arrowKeyIndex(KEY.ENTER, 0, COUNT, true)).toBeUndefined();
  });
});
