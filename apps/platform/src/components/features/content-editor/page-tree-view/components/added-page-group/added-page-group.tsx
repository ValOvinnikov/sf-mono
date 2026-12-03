'use client';

import { AddSubPage } from '@platform/components/features/content-editor/page-tree-view/components/add-sub-page/add-sub-page';
import { AddedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/added-page-item/added-page-item';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

import { addedPageGroupVariants } from './added-page-group-variants';

export type TAddedPageGroupProps = {
  parentId: TMaybeNull<string>;
  rows: readonly TPageTreeRow[];
};

export const AddedPageGroup = ({ parentId, rows }: TAddedPageGroupProps) => {
  const {
    target,
    titleOf,
    nesting,
    canAddSubPage,
    moveAmongSiblings,
    settleSiblings,
  } = useAddedPagesContext();
  const rowTitle = usePageTreeTitle();
  const { overlay } = addedPageGroupVariants();
  const canEdit = !target.isArchived;
  const isNested = Boolean(parentId);

  const renderOverlay = (id: string) => {
    const row = rows.find((sibling) => sibling.id === id);

    return (
      row && (
        <div className={overlay()}>
          <PageTreeLine
            row={row}
            title={rowTitle(row)}
            detail={undefined}
            isLocked={false}
          />
        </div>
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
      <ul className={pageTreeListVariants({ isNested })}>
        {rows.map((row, index) => (
          <AddedPageItem
            key={row.id}
            row={row}
            position={{ index, total: rows.length }}
          >
            {hasArrayGotItems(row.children) && (
              <AddedPageGroup parentId={row.id} rows={row.children} />
            )}
          </AddedPageItem>
        ))}
        {canEdit && parentId && canAddSubPage(parentId) && (
          <AddSubPage parentId={parentId} />
        )}
      </ul>
    </SortableRows>
  );
};
