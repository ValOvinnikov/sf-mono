import {
  GuideTree,
  type TGuideTreeView,
} from '@platform/components/features/content-editor/guide-tree';
import { GUIDE_TREE_ADD_PLACE } from '@platform/constants/guide';
import { GuideTreeContext } from '@platform/context/guide-tree-context';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useGuideTree } from '@platform/utils/use-guide-tree/use-guide-tree';

export type TGuideSidebarChoice = Required<
  Pick<TGuideTreeView, 'chosenId' | 'onChoose'>
>;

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

  return (
    <GuideTreeContext value={context}>
      <GuideTree
        top={root}
        view={{ ...choice, addPlace: GUIDE_TREE_ADD_PLACE.LIST_END }}
      />
    </GuideTreeContext>
  );
};
