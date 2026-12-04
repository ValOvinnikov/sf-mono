'use client';

import {
  RICH_TEXT_LINK_CARD_CLOSE_DELAY_MS,
  RICH_TEXT_LINK_CARD_OPEN_DELAY_MS,
} from '@platform/constants/rich-text-link';
import type { Editor, Path, PortableTextObject } from '@portabletext/editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useRef, useState } from 'react';

export type TLinkCardTarget = {
  element: HTMLElement;
  editor: Editor;
  annotation: PortableTextObject;
  isReadOnly: boolean;
  hoveredPath?: Path;
};

export const useLinkCard = () => {
  const [hovered, setHovered] = useState<TMaybeUndefined<TLinkCardTarget>>();
  const [caret, setCaret] = useState<TMaybeUndefined<TLinkCardTarget>>();
  const [dismissedElement, setDismissedElement] =
    useState<TMaybeUndefined<HTMLElement>>();
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stopTimer = () => clearTimeout(timerRef.current);

  useEffect(() => {
    const timer = timerRef;

    return () => clearTimeout(timer.current);
  }, []);

  const caretCard =
    caret && caret.element !== dismissedElement ? caret : undefined;

  return {
    card: hovered ?? caretCard,
    pointAtLink: (target: TLinkCardTarget) => {
      stopTimer();
      if (hovered?.element === target.element) return;
      timerRef.current = setTimeout(
        () => setHovered(target),
        RICH_TEXT_LINK_CARD_OPEN_DELAY_MS,
      );
    },
    pointAway: () => {
      stopTimer();
      timerRef.current = setTimeout(
        () => setHovered(undefined),
        RICH_TEXT_LINK_CARD_CLOSE_DELAY_MS,
      );
    },
    holdCard: stopTimer,
    showCaretCard: (target: TLinkCardTarget) => {
      setCaret(target);
      setDismissedElement(undefined);
    },
    hideCaretCard: (element: HTMLElement) =>
      setCaret((current) =>
        current?.element === element ? undefined : current,
      ),
    dismissCard: () => {
      stopTimer();
      setHovered(undefined);
      setDismissedElement(caret?.element);
    },
  };
};
