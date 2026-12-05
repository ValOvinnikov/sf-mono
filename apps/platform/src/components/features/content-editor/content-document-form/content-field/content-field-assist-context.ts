'use client';

import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, type ReactNode } from 'react';

export type TContentFieldAssist = {
  badge: ReactNode;
  actions: ReactNode;
  footer: ReactNode;
  control: { className: string; isReadOnly: boolean; placeholder?: string };
  onType: () => void;
};

/** Lets an editor attach its own header actions, mark and notes to a field the generic form renders. */
export const ContentFieldAssistContext =
  createContext<
    TMaybeUndefined<
      (path: TContentPath) => TMaybeUndefined<TContentFieldAssist>
    >
  >(undefined);
