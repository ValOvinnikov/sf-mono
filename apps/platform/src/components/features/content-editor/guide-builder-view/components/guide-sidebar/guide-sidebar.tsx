import { GuideSidebarTree } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-tree/guide-sidebar-tree';
import type { TGuideSidebarChoice } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-choice-context';
import { Card } from '@platform/components/shared/card';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { guideSidebarVariants } from './guide-sidebar-variants';

export type TGuideSidebarProps = {
  guide: TPageTreeRow;
  target: TPageTreeTarget;
  choice: TGuideSidebarChoice;
  titleField: ReactNode;
};

export const GuideSidebar = ({
  guide,
  target,
  choice,
  titleField,
}: TGuideSidebarProps) => {
  const t = useTranslations('guide');

  return (
    <Card>
      <Card.Header
        title={t('sidebar')}
        supportingText={target.isArchived ? undefined : t('sidebarHint')}
      />
      <Card.Body className={guideSidebarVariants().body()}>
        {titleField}
        <LiveRegionProvider>
          <GuideSidebarTree guide={guide} target={target} choice={choice} />
        </LiveRegionProvider>
      </Card.Body>
    </Card>
  );
};
