'use client';

import { PageSiblingRows } from '@platform/components/features/content-editor/page-sibling-rows';
import { AddSubPage } from '@platform/components/features/content-editor/page-tree-view/components/add-sub-page/add-sub-page';
import { AddedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/added-page-item/added-page-item';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
import { ShowMoreRow } from '@platform/components/features/content-editor/page-tree-view/components/show-more-row/show-more-row';
import { useSubPageBatch } from '@platform/components/features/content-editor/page-tree-view/components/show-more-row/use-sub-page-batch';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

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
  const context = useAddedPagesContext();
  const { target, canAddSubPage, settleSiblings } = context;
  const { listRef, shownRows, hiddenRows, showMore } = useSubPageBatch(rows);
  const canEdit = !target.isArchived;
  const isNested = Boolean(parentId);

  return (
    <PageSiblingRows
      parentId={parentId}
      rows={shownRows}
      edit={{
        ...context,
        settleSiblings: (id, orderedIds) =>
          settleSiblings(id, [
            ...orderedIds,
            ...hiddenRows.map((row) => row.id),
          ]),
      }}
      renderOverlayRow={(row) => (
        <PageTreeLine
          row={row}
          depth={depth}
          hasLanguages={target.hasLanguages}
          leading={<span className={pageTreeToggleVariants().spacer()} />}
        />
      )}
    >
      <ul ref={listRef} className={pageTreeListVariants({ isNested })}>
        {shownRows.map((row, index) => (
          <AddedPageItem
            key={row.id}
            row={row}
            depth={depth}
            position={{ index, total: shownRows.length }}
          >
            {!row.isGuide && hasArrayGotItems(row.children) && (
              <AddedPageGroup
                parentId={row.id}
                rows={row.children}
                depth={depth + 1}
              />
            )}
          </AddedPageItem>
        ))}
        {hasArrayGotItems(hiddenRows) && (
          <ShowMoreRow depth={depth} onShowMore={showMore} />
        )}
        {canEdit && parentId && canAddSubPage(parentId) && (
          <AddSubPage parentId={parentId} depth={depth} />
        )}
      </ul>
    </PageSiblingRows>
  );
};
