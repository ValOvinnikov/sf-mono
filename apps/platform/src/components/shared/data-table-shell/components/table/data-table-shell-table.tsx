import {
  DataTableShellHeadCell,
  type TDataTableShellColumnSort,
} from '@platform/components/shared/data-table-shell/components/head-cell/data-table-shell-head-cell';
import { DataTableShellStackedProvider } from '@platform/components/shared/data-table-shell/components/stacked-provider/data-table-shell-stacked-provider';
import { dataTableShellVariants } from '@platform/components/shared/data-table-shell/data-table-shell-variants';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
  type TDataTablePhoneRole,
  type TDataTableStacking,
} from '@platform/constants/data-table';
import type { TValueOf } from '@shinefold/config/utils';
import type { ReactNode } from 'react';
import { fromEntries } from 'remeda';

export type TDataTableShellColumn = {
  key: string;
  label: ReactNode;
  sort?: TDataTableShellColumnSort;
  width?: `${number}px` | `${number}%`;
  isLabelHidden?: boolean;
  phoneRole?: TDataTablePhoneRole;
};

export type TDataTableShellTableProps<TItem> = {
  items: TItem[];
  ariaLabel: string;
  columns: TDataTableShellColumn[];
  renderRow: (item: TItem) => ReactNode;
  stacking?: TDataTableStacking;
};

export const DataTableShellTable = <TItem,>({
  items,
  ariaLabel,
  columns,
  renderRow,
  stacking,
}: TDataTableShellTableProps<TItem>) => {
  const isStacked = Boolean(stacking);
  const hasPhoneRowLink = stacking === DATA_TABLE_STACKING.LINKED_ROWS;
  const hasWidths = columns.some(({ width }) => width);
  const { scrollRegion, table, thead, tbody, visuallyHidden } =
    dataTableShellVariants({ isStacked, hasWidths });
  const headLabel = ({ label, isLabelHidden }: TDataTableShellColumn) =>
    isLabelHidden ? <span className={visuallyHidden()}>{label}</span> : label;
  const stackedColumns = isStacked
    ? fromEntries(
        columns.map((column) => [
          column.key,
          { label: headLabel(column), phoneRole: column.phoneRole },
        ]),
      )
    : undefined;
  const hasPhoneTitle = columns.some(
    ({ phoneRole }) => isStacked && phoneRole === DATA_TABLE_PHONE_ROLE.TITLE,
  );
  const stackedRole = (role: TValueOf<typeof ARIA_ROLE>) =>
    isStacked ? role : undefined;

  return (
    // Focusable so Safari, which skips scroll containers, can scroll it by keyboard.
    <div
      className={scrollRegion()}
      role={ARIA_ROLE.REGION}
      aria-label={ariaLabel}
      tabIndex={0}
    >
      <table
        className={table()}
        role={stackedRole(ARIA_ROLE.TABLE)}
        data-stacked={isStacked || undefined}
        data-has-widths={hasWidths || undefined}
      >
        {hasWidths && (
          <colgroup>
            {columns.map(({ key, width }) => (
              <col key={key} style={{ width }} />
            ))}
          </colgroup>
        )}
        <thead className={thead()} role={stackedRole(ARIA_ROLE.ROWGROUP)}>
          <tr>
            {columns.map((column) => (
              <DataTableShellHeadCell
                key={column.key}
                label={headLabel(column)}
                sort={column.sort}
              />
            ))}
          </tr>
        </thead>
        <tbody className={tbody()} role={stackedRole(ARIA_ROLE.ROWGROUP)}>
          <DataTableShellStackedProvider
            stacked={{
              columns: stackedColumns,
              hasPhoneTitle,
              columnCount: columns.length,
              hasPhoneRowLink,
            }}
          >
            {items.map(renderRow)}
          </DataTableShellStackedProvider>
        </tbody>
      </table>
    </div>
  );
};
