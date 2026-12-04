'use client';

import type { TMaybeUndefined } from '@shinefold/config';
import { createContext, useContext, type TransitionStartFunction } from 'react';

export type TDataTableShellLoading = {
  isLoading: boolean;
  startTransition: TransitionStartFunction;
};

export const DataTableShellLoadingContext =
  createContext<TMaybeUndefined<TDataTableShellLoading>>(undefined);

export const useDataTableShellLoading = () =>
  useContext(DataTableShellLoadingContext);
