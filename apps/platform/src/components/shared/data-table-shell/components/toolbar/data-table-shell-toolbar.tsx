import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import type { IWithDataTestId } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export type TDataTableShellToolbarProps = IWithDataTestId & {
  children: ReactNode;
};

export const DataTableShellToolbar = ({
  children,
  dataTestId,
}: TDataTableShellToolbarProps) => {
  const { toolbar } = dataTableShellVariants();

  return (
    <div data-testid={dataTestId} className={toolbar()}>
      {children}
    </div>
  );
};
