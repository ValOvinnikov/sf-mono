'use client';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useRef, useState } from 'react';

import { isSamePosition, type TTableCellPosition } from './table-rows';

export const useTableSelection = (
  positions: readonly TTableCellPosition[],
  editorId: string,
) => {
  const [chosen, setChosen] = useState<TMaybeUndefined<TTableCellPosition>>(
    positions[0],
  );
  const selected = positions.find(
    (position) => chosen && isSamePosition(position, chosen),
  );
  const shouldFocusRef = useRef(true);

  useEffect(() => {
    if (!shouldFocusRef.current || !selected) return;
    shouldFocusRef.current = false;
    document.getElementById(editorId)?.focus();
  }, [selected, editorId]);

  const select = (position: TTableCellPosition) => {
    shouldFocusRef.current = true;
    setChosen(position);
  };

  return { selected, select, setSelected: setChosen };
};
