'use client';

import { GuideSidebarGroup } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-group/guide-sidebar-group';
import { GuideSidebarRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-row/guide-sidebar-row';
import { GuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { guideSidebarVariants } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-variants';
import { useGuideSidebar } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/use-guide-sidebar';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';

export type TGuideSidebarTreeProps = {
  guide: TPageTreeRow;
  target: TPageTreeTarget;
  chosenId: string;
  onChoose: (id: string) => void;
};

export const GuideSidebarTree = ({
  guide,
  target,
  chosenId,
  onChoose,
}: TGuideSidebarTreeProps) => {
  const { root, context } = useGuideSidebar(guide, target, {
    chosenId,
    onChoose,
  });
  const { list } = guideSidebarVariants();

  return (
    <GuideSidebarContext value={context}>
      <ul className={list()}>
        <li>
          <GuideSidebarRow
            page={root}
            kind={GUIDE_ROW_KIND.GUIDE}
            isChosen={root.id === chosenId}
            onChoose={onChoose}
          />
        </li>
        <li>
          <GuideSidebarGroup parent={root} kind={GUIDE_ROW_KIND.CHAPTER} />
        </li>
      </ul>
    </GuideSidebarContext>
  );
};
