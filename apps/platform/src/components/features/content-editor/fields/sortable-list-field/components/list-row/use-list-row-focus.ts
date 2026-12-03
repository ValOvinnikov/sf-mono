import { FOCUSABLE_SELECTOR } from '@platform/constants/focusable';
import type { TMaybeNull } from '@shinefold/config/types';
import { useEffect, useRef } from 'react';

export const useListRowFocus = (isOpen: boolean) => {
  const panelRef = useRef<TMaybeNull<HTMLDivElement>>(null);
  const editRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    if (isOpen) {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    } else if (wasOpen.current) {
      editRef.current?.focus();
    }

    wasOpen.current = isOpen;
  }, [isOpen]);

  return { panelRef, editRef };
};
