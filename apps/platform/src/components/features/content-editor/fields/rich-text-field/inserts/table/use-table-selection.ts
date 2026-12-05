'use client';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import { isSamePosition, type TTableCellPosition } from './table-rows';

type TChosenCell = {
  position: TMaybeUndefined<TTableCellPosition>;
  isFocused: boolean;
};

export const useTableSelection = (positions: readonly TTableCellPosition[]) => {
  const [chosen, setChosen] = useState<TChosenCell>({
    position: positions[0],
    isFocused: true,
  });
  const { position: chosenPosition, isFocused } = chosen;
  const selected = positions.find(
    (position) => chosenPosition && isSamePosition(position, chosenPosition),
  );

  return {
    selected,
    isSelectedFocused: isFocused,
    select: (position: TTableCellPosition) =>
      setChosen({ position, isFocused: true }),
    setSelected: (position: TMaybeUndefined<TTableCellPosition>) =>
      setChosen({ position, isFocused: false }),
  };
};
