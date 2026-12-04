'use client';

import { GuideSidebarTree } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-tree/guide-sidebar-tree';
import { Card } from '@platform/components/shared/card';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useTranslations } from 'next-intl';

export type TGuideSidebarProps = {
  guide: TPageTreeRow;
  target: TPageTreeTarget;
  chosenId: string;
  onChoose: (id: string) => void;
};

export const GuideSidebar = ({
  guide,
  target,
  chosenId,
  onChoose,
}: TGuideSidebarProps) => {
  const t = useTranslations('guide');

  return (
    <Card>
      <Card.Header
        title={t('sidebar')}
        supportingText={target.isArchived ? undefined : t('sidebarHint')}
      />
      <Card.Body>
        <LiveRegionProvider>
          <GuideSidebarTree
            guide={guide}
            target={target}
            chosenId={chosenId}
            onChoose={onChoose}
          />
        </LiveRegionProvider>
      </Card.Body>
    </Card>
  );
};
