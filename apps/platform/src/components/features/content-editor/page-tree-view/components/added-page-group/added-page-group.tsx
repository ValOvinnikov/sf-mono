'use client';

import { PageSiblingRows } from '@platform/components/features/content-editor/page-sibling-rows';
import { AddSubPage } from '@platform/components/features/content-editor/page-tree-view/components/add-sub-page/add-sub-page';
import { AddedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/added-page-item/added-page-item';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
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
  const { target, hasLanguages, canAddSubPage } = context;
  const canEdit = !target.isArchived;
  const isNested = Boolean(parentId);

  return (
    <PageSiblingRows
      parentId={parentId}
      rows={rows}
      edit={context}
      renderOverlayRow={(row) => (
        <PageTreeLine
          row={row}
          depth={depth}
          hasLanguages={hasLanguages}
          detail={undefined}
          leading={<span className={pageTreeToggleVariants().spacer()} />}
        />
      )}
    >
      <ul className={pageTreeListVariants({ isNested })}>
        {rows.map((row, index) => (
          <AddedPageItem
            key={row.id}
            row={row}
            depth={depth}
            position={{ index, total: rows.length }}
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
        {canEdit && parentId && canAddSubPage(parentId) && (
          <AddSubPage parentId={parentId} depth={depth} />
        )}
      </ul>
    </PageSiblingRows>
  );
};
