'use client';

import {
  DataTableShellStackedContext,
  type TDataTableShellStacked,
} from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import type { ReactNode } from 'react';

export type TDataTableShellStackedProviderProps = {
  stacked: TDataTableShellStacked;
  children: ReactNode;
};

export const DataTableShellStackedProvider = ({
  stacked,
  children,
}: TDataTableShellStackedProviderProps) => (
  <DataTableShellStackedContext.Provider value={stacked}>
    {children}
  </DataTableShellStackedContext.Provider>
);
