import { GuidePageMenu } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-page-menu/guide-page-menu';
import { GuideSidebarRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-row/guide-sidebar-row';
import { useGuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { usePageSiblingRow } from '@platform/components/features/content-editor/page-sibling-rows';
import {
  SortableRowGrip,
  SortableRowMoves,
  type TSortableRowPosition,
} from '@platform/components/shared/sortable-rows';
import { GUIDE_ROW_KIND, type TGuideRowKind } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { guideSidebarItemVariants } from './guide-sidebar-item-variants';

export type TGuideSidebarItemProps = {
  row: TPageTreeRow;
  kind: TGuideRowKind;
  position: TSortableRowPosition;
  children?: ReactNode;
};

export const GuideSidebarItem = ({
  row,
  kind,
  position,
  children,
}: TGuideSidebarItemProps) => {
  const t = useTranslations('pageTree');
  const { canEdit, chosenId, onChoose } = useGuideSidebarContext();
  const { title, isMovingHere, rowRef, rowStyle, classes, grip } =
    usePageSiblingRow(row);
  const { id } = row;
  const canMove = canEdit && !isUntranslatedPage(row);
  const { item, movingHere } = classes;
  const { line } = guideSidebarItemVariants();

  return (
    <li ref={rowRef} style={rowStyle} className={item()}>
      <div className={line()}>
        {canMove && <SortableRowGrip {...grip} />}
        <GuideSidebarRow
          page={row}
          kind={kind}
          isChosen={id === chosenId}
          onChoose={onChoose}
        />
        {isMovingHere && (
          <span className={movingHere()}>{t('movingHere')}</span>
        )}
        {canMove && (
          <SortableRowMoves id={id} title={title} position={position} />
        )}
        {canMove && kind === GUIDE_ROW_KIND.PAGE && (
          <GuidePageMenu id={id} title={title} />
        )}
      </div>
      {children}
    </li>
  );
};
