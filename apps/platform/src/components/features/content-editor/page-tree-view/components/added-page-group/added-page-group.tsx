'use client';

import { AddSubPage } from '@platform/components/features/content-editor/page-tree-view/components/add-sub-page/add-sub-page';
import { AddedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/added-page-item/added-page-item';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

import { addedPageGroupVariants } from './added-page-group-variants';

export type TAddedPageGroupProps = {
  parentId: TMaybeNull<string>;
  rows: readonly TPageTreeRow[];
  depth: number;
};

export const AddedPageGroup = ({
  parentId,
  rows,
  depth,
}: TAddedPageGroupProps) => {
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
            depth={depth}
            detail={undefined}
            isLocked={false}
            leading={<span className={pageTreeToggleVariants().spacer()} />}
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
            depth={depth}
            position={{ index, total: rows.length }}
          >
            {hasArrayGotItems(row.children) && (
              <AddedPageGroup
                parentId={row.id}
                rows={row.children}
                depth={depth + 1}
              />
            )}
          </AddedPageItem>
        ))}
        {canEdit && parentId && canAddSubPage(parentId) && (
          <AddSubPage parentId={parentId} depth={depth} />
        )}
      </ul>
    </SortableRows>
  );
};
