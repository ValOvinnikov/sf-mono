'use client';

import {
  DataTableShellStackedContext,
  type TDataTableShellStackedColumns,
} from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import type { TMaybeUndefined } from '@shinefold/config';
import type { ReactNode } from 'react';

export type TDataTableShellStackedProviderProps = {
  columns: TMaybeUndefined<TDataTableShellStackedColumns>;
  children: ReactNode;
};

export const DataTableShellStackedProvider = ({
  columns,
  children,
}: TDataTableShellStackedProviderProps) => (
  <DataTableShellStackedContext.Provider value={columns}>
    {children}
  </DataTableShellStackedContext.Provider>
);
