'use client';

import { DataTableShellLoadingContext } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import type { IWithChildren } from '@shinefold/config/react';
import { useTransition } from 'react';

export const DataTableShellLoadingProvider = ({ children }: IWithChildren) => {
  const [isLoading, startTransition] = useTransition();

  return (
    <DataTableShellLoadingContext value={{ isLoading, startTransition }}>
      {children}
    </DataTableShellLoadingContext>
  );
};
