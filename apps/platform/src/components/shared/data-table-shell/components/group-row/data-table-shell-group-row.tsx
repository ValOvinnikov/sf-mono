'use client';

import { useDataTableShellStacked } from '@platform/components/shared/data-table-shell/data-table-shell-stacked-context';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { TABLE_HEADER_SCOPE } from '@platform/constants/data-table';
import type { IWithChildren } from '@shinefold/config/react';

export const DataTableShellGroupRow = ({ children }: IWithChildren) => {
  const { columns, columnCount } = useDataTableShellStacked();
  const { groupRow, groupCell } = dataTableShellVariants();

  return (
    <tr className={groupRow()} role={columns && ARIA_ROLE.ROW}>
      <th
        scope={TABLE_HEADER_SCOPE.ROW}
        colSpan={columnCount}
        className={groupCell()}
        role={columns && ARIA_ROLE.ROWHEADER}
      >
        <Text variant="meta" as="span">
          {children}
        </Text>
      </th>
    </tr>
  );
};
