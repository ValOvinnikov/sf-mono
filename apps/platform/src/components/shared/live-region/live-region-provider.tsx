'use client';

import type { IWithChildren } from '@shinefold/config/react';
import { useCallback, useState } from 'react';

import { LiveRegionContext } from './live-region-context';
import { liveRegionVariants } from './live-region-variants';

type TAnnouncement = { message: string; count: number };

export const LiveRegionProvider = ({ children }: IWithChildren) => {
  const [{ message, count }, setAnnouncement] = useState<TAnnouncement>({
    message: '',
    count: 0,
  });
  const announce = useCallback(
    (next: string) =>
      setAnnouncement((current) => ({
        message: next,
        count: current.count + 1,
      })),
    [],
  );

  return (
    <LiveRegionContext value={announce}>
      {children}
      <div role="status" aria-live="polite" className={liveRegionVariants()}>
        {/* A new key replaces the text node, so a repeated message is read again. */}
        <span key={count}>{message}</span>
      </div>
    </LiveRegionContext>
  );
};
