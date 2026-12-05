'use client';

import { useDataTableShellStacked } from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { hasLength } from '@shinefold/utils/primitives';
import { Children, type ReactNode } from 'react';

export type TDataTableShellCellProps = {
  column?: string;
  children: ReactNode;
};

export const DataTableShellCell = ({
  column,
  children,
}: TDataTableShellCellProps) => {
  const { columns: stackedColumns, hasPhoneRowLink } =
    useDataTableShellStacked();
  const stackedColumn = column ? stackedColumns?.[column] : undefined;
  const phoneRole = stackedColumn?.phoneRole;
  const { cell, stackedCellLabel } = dataTableShellVariants({
    phoneRole,
    hasPhoneRole: Boolean(phoneRole),
    hasPhoneRowLink,
  });

  if (!stackedColumns) {
    return <td className={cell()}>{children}</td>;
  }

  return (
    <td className={cell()} role={ARIA_ROLE.CELL}>
      {hasLength(Children.toArray(children)) && (
        <>
          {stackedColumn?.label && (
            <span className={stackedCellLabel()}>{stackedColumn.label}</span>
          )}{' '}
          {children}
        </>
      )}
    </td>
  );
};
