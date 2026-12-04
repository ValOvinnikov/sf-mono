import { arrowKeyIndex } from '@platform/utils/arrow-key-index/arrow-key-index';
import type { TMaybeNull } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { useRef, type KeyboardEvent } from 'react';

type TOptionNode = TMaybeNull<HTMLButtonElement>;

type TLockedArrowFocusOptions = {
  hasVerticalArrows?: boolean;
};

// Base UI's toggle and radio groups skip `aria-disabled` items in arrow navigation, so a locked group moves focus itself.
export const useLockedArrowFocus = (
  isLocked: boolean,
  { hasVerticalArrows = false }: TLockedArrowFocusOptions = {},
) => {
  const optionRefs = useRef<TOptionNode[]>([]);

  const setOptionRef = (index: number) => (node: TOptionNode) => {
    optionRefs.current[index] = node;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isLocked) return;
    const options = optionRefs.current;
    const current = options.findIndex((option) => option === event.target);
    const next = arrowKeyIndex(
      event.key,
      current,
      options.length,
      hasVerticalArrows,
    );
    if (current === -1 || isUndefined(next)) return;
    event.preventDefault();
    options[next]?.focus();
  };

  return { setOptionRef, onKeyDown };
};
