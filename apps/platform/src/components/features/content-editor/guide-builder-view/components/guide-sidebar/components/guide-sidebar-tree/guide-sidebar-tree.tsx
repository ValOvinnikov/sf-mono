import { GuideSidebarGroup } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-group/guide-sidebar-group';
import {
  GuideSidebarChoiceContext,
  type TGuideSidebarChoice,
} from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-choice-context';
import { guideSidebarVariants } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-variants';
import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import { GuideTreeContext } from '@platform/context/guide-tree-context';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useGuideTree } from '@platform/utils/use-guide-tree/use-guide-tree';

export type TGuideSidebarTreeProps = {
  guide: TPageTreeRow;
  target: TPageTreeTarget;
  choice: TGuideSidebarChoice;
};

export const GuideSidebarTree = ({
  guide,
  target,
  choice,
}: TGuideSidebarTreeProps) => {
  const { root, context } = useGuideTree(guide, target);
  const { chosenId, onChoose } = choice;
  const { list } = guideSidebarVariants();

  return (
    <GuideTreeContext value={context}>
      <GuideSidebarChoiceContext value={choice}>
        <ul className={list()}>
          <li>
            <GuideTreeRow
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
      </GuideSidebarChoiceContext>
    </GuideTreeContext>
  );
};
