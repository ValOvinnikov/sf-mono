import { GuideTreeGroup } from '@platform/components/features/content-editor/guide-tree/components/guide-tree-group/guide-tree-group';
import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import type { ReactNode } from 'react';

import { guideTreeVariants } from './guide-tree-variants';
import {
  GuideTreeViewContext,
  type TGuideTreeView,
} from './guide-tree-view-context';

export type TGuideTreeProps = {
  top: TPageTreeRow;
  view: TGuideTreeView;
  emptyNote?: ReactNode;
};

export const GuideTree = ({ top, view, emptyNote }: TGuideTreeProps) => {
  const { chosenId, onChoose, isCompact } = view;
  const { list } = guideTreeVariants({ isCompact });

  return (
    <GuideTreeViewContext value={view}>
      <ul className={list()}>
        <li>
          <GuideTreeRow
            page={top}
            kind={GUIDE_ROW_KIND.GUIDE}
            isChosen={top.id === chosenId}
            isCompact={isCompact}
            onChoose={onChoose}
          />
        </li>
        <li>
          {emptyNote && !hasArrayGotItems(top.children) ? (
            emptyNote
          ) : (
            <GuideTreeGroup parent={top} kind={GUIDE_ROW_KIND.CHAPTER} />
          )}
        </li>
      </ul>
    </GuideTreeViewContext>
  );
};
