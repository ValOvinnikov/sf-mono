import {
  PARITY_LENGTH_TOLERANCE_PX,
  PARITY_PRESENCE,
  PARITY_PRESENCE_PROPERTY,
} from '@platform/constants/parity';
import type { TMaybeNull } from '@shinefold/config';
import { isNumber, keys } from 'remeda';

import type {
  TParityFailure,
  TParityMeasure,
  TParityValue,
} from './parity-types';
import { roundParityLength } from './round-parity-length';

const presenceOf = (measure: TMaybeNull<TParityMeasure>) =>
  measure ? PARITY_PRESENCE.PRESENT : PARITY_PRESENCE.ABSENT;

const isWithinTolerance = (board: TParityValue, screen: TParityValue) =>
  isNumber(board) && isNumber(screen)
    ? roundParityLength(Math.abs(board - screen)) <= PARITY_LENGTH_TOLERANCE_PX
    : board === screen;

export const diffParityMeasures = (
  element: string,
  board: TMaybeNull<TParityMeasure>,
  screen: TMaybeNull<TParityMeasure>,
): TParityFailure[] => {
  if (!board || !screen) {
    return [
      {
        element,
        property: PARITY_PRESENCE_PROPERTY,
        board: presenceOf(board),
        screen: presenceOf(screen),
      },
    ];
  }
  return keys(board)
    .filter((property) => !isWithinTolerance(board[property], screen[property]))
    .map((property) => ({
      element,
      property,
      board: board[property],
      screen: screen[property],
    }));
};
