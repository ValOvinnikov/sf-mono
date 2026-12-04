'use client';

import { DataTableShellLoadingContext } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import type { IWithChildren } from '@shinefold/config/react';
import { useTransition } from 'react';

export type TDataTableShellLoadingProviderProps = IWithChildren & {
  isLoading: boolean;
};

export const DataTableShellLoadingProvider = ({
  isLoading,
  children,
}: TDataTableShellLoadingProviderProps) => {
  const [isPending, startTransition] = useTransition();

  return (
    <DataTableShellLoadingContext
      value={{ isLoading: isLoading || isPending, startTransition }}
    >
      {children}
    </DataTableShellLoadingContext>
  );
};
