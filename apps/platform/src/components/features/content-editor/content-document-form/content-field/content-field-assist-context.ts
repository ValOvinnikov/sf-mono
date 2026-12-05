'use client';

import type { TFieldTint } from '@platform/constants/field-tint';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, type ReactNode, useContext } from 'react';

export type TContentFieldAssist = {
  badge: ReactNode;
  actions: ReactNode;
  footer: ReactNode;
  control: { tint?: TFieldTint; isReadOnly: boolean; placeholder?: string };
  onType: () => void;
};

/** Lets an editor attach its own header actions, mark and notes to a field the generic form renders. */
export const ContentFieldAssistContext =
  createContext<
    TMaybeUndefined<
      (path: TContentPath) => TMaybeUndefined<TContentFieldAssist>
    >
  >(undefined);

export const useContentFieldAssist = (
  path: TContentPath,
): TMaybeUndefined<TContentFieldAssist> =>
  useContext(ContentFieldAssistContext)?.(path);
