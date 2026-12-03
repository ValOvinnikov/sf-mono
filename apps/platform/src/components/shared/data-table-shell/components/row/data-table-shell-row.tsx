'use client';

import { useDataTableShellStackedColumns } from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import type { ReactNode } from 'react';

export type TDataTableShellRowProps = {
  children: ReactNode;
};

export const DataTableShellRow = ({ children }: TDataTableShellRowProps) => {
  const stackedColumns = useDataTableShellStackedColumns();
  const hasPhoneTitle = Object.values(stackedColumns ?? {}).some(
    ({ phoneRole }) => phoneRole === DATA_TABLE_PHONE_ROLE.TITLE,
  );
  const { row } = dataTableShellVariants({ hasPhoneTitle });

  return (
    <tr className={row()} role={stackedColumns && ARIA_ROLE.ROW}>
      {children}
    </tr>
  );
};
