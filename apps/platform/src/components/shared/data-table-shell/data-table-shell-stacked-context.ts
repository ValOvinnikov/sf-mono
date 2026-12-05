'use client';

import type { TDataTablePhoneRole } from '@platform/constants/data-table';
import type { TMaybeUndefined } from '@shinefold/config';
import { createContext, useContext, type ReactNode } from 'react';

type TDataTableShellStackedColumns = Record<
  string,
  { label: ReactNode; phoneRole?: TDataTablePhoneRole }
>;

export type TDataTableShellStacked = {
  columns: TMaybeUndefined<TDataTableShellStackedColumns>;
  hasPhoneTitle: boolean;
  columnCount: number;
  hasPhoneRowLink: boolean;
};

export const DataTableShellStackedContext =
  createContext<TMaybeUndefined<TDataTableShellStacked>>(undefined);

export const useDataTableShellStacked = () => {
  const stacked = useContext(DataTableShellStackedContext);
  if (!stacked) {
    throw new Error(
      'DataTableShell.Row and Cell render inside DataTableShell.',
    );
  }
  return stacked;
};
