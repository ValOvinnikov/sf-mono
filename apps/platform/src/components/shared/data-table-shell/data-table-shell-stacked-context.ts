'use client';

import type { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import type { TMaybeUndefined } from '@shinefold/config';
import type { TValueOf } from '@shinefold/config/utils';
import { createContext, useContext, type ReactNode } from 'react';

export type TDataTablePhoneRole = TValueOf<typeof DATA_TABLE_PHONE_ROLE>;

export type TDataTableShellStackedColumns = Record<
  string,
  { label: ReactNode; phoneRole?: TDataTablePhoneRole }
>;

export const DataTableShellStackedContext =
  createContext<TMaybeUndefined<TDataTableShellStackedColumns>>(undefined);

export const useDataTableShellStackedColumns = () =>
  useContext(DataTableShellStackedContext);
