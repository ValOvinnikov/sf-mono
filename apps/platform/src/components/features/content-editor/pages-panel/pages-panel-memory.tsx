'use client';

import { PAGES_PANEL_HIDDEN_COOKIE } from '@platform/constants/pages-panel';
import { setPersistentCookie } from '@platform/utils/persistent-cookie/persistent-cookie';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, type ReactNode, use, useRef, useState } from 'react';

export type TPagesPanelPlace = {
  openChapterIds: readonly string[];
  scrollTop: number;
  query: string;
};

type TPagesPanelMemory = {
  isHidden: boolean;
  rememberHidden: (isHidden: boolean) => void;
  placeOf: (topId: string) => TMaybeUndefined<TPagesPanelPlace>;
  rememberPlace: (topId: string, place: TPagesPanelPlace) => void;
};

const PagesPanelMemoryContext = createContext<TPagesPanelMemory>({
  isHidden: false,
  rememberHidden: () => undefined,
  placeOf: () => undefined,
  rememberPlace: () => undefined,
});

type TPagesPanelMemoryProviderProps = {
  isInitiallyHidden: boolean;
  children: ReactNode;
};

// Each page editor mounts afresh, so the panel's place lives in the layout above them.
export const PagesPanelMemoryProvider = ({
  isInitiallyHidden,
  children,
}: TPagesPanelMemoryProviderProps) => {
  const [isHidden, setIsHidden] = useState(isInitiallyHidden);
  const placesRef = useRef(new Map<string, TPagesPanelPlace>());

  const memory: TPagesPanelMemory = {
    isHidden,
    rememberHidden: (next) => {
      setPersistentCookie(PAGES_PANEL_HIDDEN_COOKIE, String(next));
      setIsHidden(next);
    },
    placeOf: (topId) => placesRef.current.get(topId),
    rememberPlace: (topId, place) => {
      placesRef.current.set(topId, place);
    },
  };

  return (
    <PagesPanelMemoryContext value={memory}>{children}</PagesPanelMemoryContext>
  );
};

export const usePagesPanelMemory = () => use(PagesPanelMemoryContext);
