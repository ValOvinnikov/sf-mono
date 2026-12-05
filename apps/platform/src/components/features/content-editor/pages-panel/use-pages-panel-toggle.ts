import { MEDIA_QUERY } from '@platform/constants/media-query';
import type { TMaybeNull } from '@shinefold/config/types';
import { useEffect, useRef, useState } from 'react';

export const usePagesPanelToggle = (
  isHidden: boolean,
  setIsHidden: (isHidden: boolean) => void,
) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const hideRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const showRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const isFocusMovingRef = useRef(false);

  useEffect(() => {
    if (!isFocusMovingRef.current) return;
    isFocusMovingRef.current = false;
    (isHidden ? showRef : hideRef).current?.focus();
  }, [isHidden]);

  const setShown = (isShown: boolean) => {
    isFocusMovingRef.current = true;
    setIsHidden(!isShown);
  };

  return {
    hideRef,
    showRef,
    hide: () => setShown(false),
    show: () => {
      if (window.matchMedia(MEDIA_QUERY.LG_UP).matches) setShown(true);
      else setIsSheetOpen(true);
    },
    isSheetOpen,
    setIsSheetOpen,
  };
};
