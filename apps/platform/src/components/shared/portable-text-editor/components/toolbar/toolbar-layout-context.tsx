'use client';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

type TToolbarLayout = { isCompact: boolean };

const ToolbarLayoutContext =
  createContext<TMaybeUndefined<TToolbarLayout>>(undefined);

export const ToolbarLayoutProvider = ToolbarLayoutContext.Provider;

export const useToolbarLayout = (): TToolbarLayout => {
  const layout = useContext(ToolbarLayoutContext);
  if (!layout) {
    throw new Error(
      'useToolbarLayout must be used within a PortableTextEditorToolbar',
    );
  }
  return layout;
};
