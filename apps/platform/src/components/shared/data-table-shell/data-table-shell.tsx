import { Card } from '@platform/components/shared/card';
import {
  mapCompoundSlots,
  type TCompoundChildren,
  type TCompoundComponent,
} from '@platform/lib/react';
import type { TMaybeUndefined } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import type { ElementType, ReactElement } from 'react';

import { DataTableShellCell } from './components/cell/data-table-shell-cell';
import { DataTableShellFooter } from './components/footer/data-table-shell-footer';
import { DataTableShellNote } from './components/note/data-table-shell-note';
import { DataTableShellRow } from './components/row/data-table-shell-row';
import {
  DataTableShellTable,
  type TDataTableShellTableProps,
} from './components/table/data-table-shell-table';
import {
  DataTableShellTitle,
  type TDataTableShellTitleProps,
} from './components/title/data-table-shell-title';
import { DataTableShellToolbar } from './components/toolbar/data-table-shell-toolbar';
import { dataTableShellVariants } from './data-table-shell-variants';

const DataTableShellSlots = {
  Title: DataTableShellTitle,
  Toolbar: DataTableShellToolbar,
  Note: DataTableShellNote,
  Footer: DataTableShellFooter,
} satisfies Record<string, ElementType>;

const DataTableShellParts = {
  ...DataTableShellSlots,
  Row: DataTableShellRow,
  Cell: DataTableShellCell,
} satisfies Record<string, ElementType>;

type TDataTableShellProps<TItem> = Omit<
  TDataTableShellTableProps<TItem>,
  'isStacked'
> & {
  emptyMessage: string;
  isStacked?: boolean;
  children?: TCompoundChildren<typeof DataTableShellSlots>;
};

const DataTableShellRoot = <TItem,>({
  items,
  emptyMessage,
  isStacked = false,
  children,
  ...table
}: TDataTableShellProps<TItem>) => {
  const { root, card, empty } = dataTableShellVariants();
  const { slots } = mapCompoundSlots(children, DataTableShellSlots);
  const title = slots.Title as TMaybeUndefined<
    ReactElement<TDataTableShellTitleProps>
  >;

  const tableCard = (
    <Card className={card()} aria-labelledby={title?.props.id}>
      <>
        {title}
        {hasLength(items) ? (
          <DataTableShellTable items={items} isStacked={isStacked} {...table} />
        ) : (
          <p className={empty()}>{emptyMessage}</p>
        )}
        {slots.Note}
        {slots.Footer}
      </>
    </Card>
  );

  return slots.Toolbar ? (
    <div className={root()}>
      {slots.Toolbar}
      {tableCard}
    </div>
  ) : (
    tableCard
  );
};

export const DataTableShell: TCompoundComponent<
  typeof DataTableShellRoot,
  typeof DataTableShellParts
> = Object.assign(DataTableShellRoot, DataTableShellParts);
