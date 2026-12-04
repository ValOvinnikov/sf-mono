import { arrowKeyIndex } from '@platform/utils/arrow-key-index/arrow-key-index';
import type { TMaybeNull } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { useRef, type KeyboardEvent } from 'react';

type TOptionNode = TMaybeNull<HTMLButtonElement>;

type TLockedArrowFocusOptions = {
  optionCount: number;
  hasVerticalArrows?: boolean;
  lockedIndices?: ReadonlySet<number>;
  onArriveAtOpenOption?: (index: number) => void;
};

const NO_LOCKED_INDICES: ReadonlySet<number> = new Set();

// Base UI's toggle and radio groups skip `aria-disabled` items in arrow navigation, so a locked group, or a step onto or off a locked option, moves focus itself.
export const useLockedArrowFocus = (
  isLocked: boolean,
  {
    optionCount,
    hasVerticalArrows = false,
    lockedIndices = NO_LOCKED_INDICES,
    onArriveAtOpenOption,
  }: TLockedArrowFocusOptions,
) => {
  const optionRefs = useRef<TOptionNode[]>([]);

  const setOptionRef = (index: number) => (node: TOptionNode) => {
    optionRefs.current[index] = node;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = optionRefs.current.slice(0, optionCount);
    const current = options.findIndex((option) => option === event.target);
    const next = arrowKeyIndex(
      event.key,
      current,
      options.length,
      hasVerticalArrows,
    );
    if (current === -1 || isUndefined(next)) return;
    const touchesLockedOption =
      lockedIndices.has(current) || lockedIndices.has(next);
    if (!isLocked && !touchesLockedOption) return;
    event.preventDefault();
    event.stopPropagation();
    options[next]?.focus();
    if (!isLocked && !lockedIndices.has(next)) onArriveAtOpenOption?.(next);
  };

  return { setOptionRef, onKeyDown };
};
