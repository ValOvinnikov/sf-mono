'use client';

import { SortableRows } from '@platform/components/shared/sortable-rows';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPageSiblingEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import type { TMaybeNull } from '@shinefold/config/types';
import type { ReactNode } from 'react';

import { pageSiblingRowsVariants } from './page-sibling-rows-variants';

export type TPageSiblingRowsProps = {
  parentId: TMaybeNull<string>;
  rows: readonly TPageTreeRow[];
  edit: TPageSiblingEdit;
  renderOverlayRow: (row: TPageTreeRow) => ReactNode;
  children: ReactNode;
};

export const PageSiblingRows = ({
  parentId,
  rows,
  edit: { titleOf, nesting, moveAmongSiblings, settleSiblings },
  renderOverlayRow,
  children,
}: TPageSiblingRowsProps) => {
  const renderOverlay = (id: string) => {
    const row = rows.find((sibling) => sibling.id === id);

    return (
      row && (
        <div className={pageSiblingRowsVariants()}>{renderOverlayRow(row)}</div>
      )
    );
  };

  return (
    <SortableRows
      ids={rows.map(({ id }) => id)}
      titleOf={titleOf}
      onMove={(from, to) => moveAmongSiblings(parentId, from, to)}
      onSettle={(orderedIds) => settleSiblings(parentId, orderedIds)}
      nesting={nesting}
      renderOverlay={renderOverlay}
    >
      {children}
    </SortableRows>
  );
};
