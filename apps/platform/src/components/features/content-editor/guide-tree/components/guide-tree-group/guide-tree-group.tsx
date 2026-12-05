import { GuideAddRow } from '@platform/components/features/content-editor/guide-tree/components/guide-add-row/guide-add-row';
import { GuideTreeItem } from '@platform/components/features/content-editor/guide-tree/components/guide-tree-item/guide-tree-item';
import { useGuideTreeView } from '@platform/components/features/content-editor/guide-tree/guide-tree-view-context';
import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { PageSiblingRows } from '@platform/components/features/content-editor/page-sibling-rows';
import {
  GUIDE_ROW_KIND,
  GUIDE_TREE_ADD_PLACE,
  type TGuideRowKind,
} from '@platform/constants/guide';
import { useGuideTreeContext } from '@platform/context/guide-tree-context';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import type { ReactNode } from 'react';

import { guideTreeGroupVariants } from './guide-tree-group-variants';

export type TGuideTreeGroupProps = {
  parent: TPageTreeRow;
  kind: TGuideRowKind;
  addBox?: ReactNode;
};

export const GuideTreeGroup = ({
  parent,
  kind,
  addBox,
}: TGuideTreeGroupProps) => {
  const context = useGuideTreeContext();
  const { addPlace, isCompact, onChoose } = useGuideTreeView();
  const { id: parentId, children: rows } = parent;
  const isChapterList = kind === GUIDE_ROW_KIND.CHAPTER;
  const hasAddRow =
    addPlace === GUIDE_TREE_ADD_PLACE.LIST_END &&
    context.canEdit &&
    !isUntranslatedPage(parent);

  return (
    <PageSiblingRows
      parentId={parentId}
      rows={rows}
      edit={context}
      renderOverlayRow={(row) => (
        <GuideTreeRow
          page={row}
          kind={kind}
          isChosen={false}
          isCompact={isCompact}
          onChoose={onChoose}
        />
      )}
    >
      <ul
        className={guideTreeGroupVariants({
          isNested: !isChapterList,
          isCompact,
        })}
      >
        {rows.map((row, index) => (
          <GuideTreeItem
            key={row.id}
            row={row}
            kind={kind}
            position={{ index, total: rows.length }}
            renderPages={
              isChapterList
                ? (pagesAddBox) => (
                    <GuideTreeGroup
                      parent={row}
                      kind={GUIDE_ROW_KIND.PAGE}
                      addBox={pagesAddBox}
                    />
                  )
                : undefined
            }
          />
        ))}
        {addBox}
        {hasAddRow && <GuideAddRow parent={parent} kind={kind} />}
      </ul>
    </PageSiblingRows>
  );
};
