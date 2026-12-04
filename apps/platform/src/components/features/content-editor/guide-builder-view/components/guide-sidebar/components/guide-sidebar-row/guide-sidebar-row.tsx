import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TGuideRowKind } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';

import { guideSidebarRowVariants } from './guide-sidebar-row-variants';

export type TGuideSidebarRowProps = {
  page: TPageTreeRow;
  kind: TGuideRowKind;
  isChosen: boolean;
  onChoose: (id: string) => void;
};

export const GuideSidebarRow = ({
  page,
  kind,
  isChosen,
  onChoose,
}: TGuideSidebarRowProps) => {
  const title = usePageTreeTitle()(page);
  const { root, title: titleSlot } = guideSidebarRowVariants({
    kind,
    isChosen,
  });

  return (
    <Button
      variant={BUTTON_VARIANT.UNSTYLED}
      className={root()}
      aria-current={isChosen || undefined}
      onClick={() => onChoose(page.id)}
    >
      <span className={titleSlot()}>{title}</span>
      <ContentStatusBadge status={page.status} />
    </Button>
  );
};
