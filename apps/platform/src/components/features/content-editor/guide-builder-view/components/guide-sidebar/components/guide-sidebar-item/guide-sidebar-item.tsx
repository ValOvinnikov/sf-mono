'use client';

import { GuideSidebarRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/components/guide-sidebar-row/guide-sidebar-row';
import { useGuideSidebarContext } from '@platform/components/features/content-editor/guide-builder-view/components/guide-sidebar/guide-sidebar-context';
import { pageSiblingRowVariants } from '@platform/components/features/content-editor/page-sibling-rows';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
  useSortableRows,
} from '@platform/components/shared/sortable-rows';
import type { TGuideRowKind } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { guideSidebarItemVariants } from './guide-sidebar-item-variants';

export type TGuideSidebarItemProps = {
  row: TPageTreeRow;
  kind: TGuideRowKind;
  position: { index: number; total: number };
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
  const { nestTargetId } = useSortableRows();
  const {
    rowRef,
    rowStyle,
    isPlaceholder,
    isHeld,
    gripRef,
    gripListeners,
    onGripKeyDown,
  } = useSortableRow(row.id);
  const title = usePageTreeTitle()(row);
  const { id } = row;
  const isMovingHere = nestTargetId === id;
  const { item, movingHere } = pageSiblingRowVariants({
    isPlaceholder,
    isHeld,
    isMovingHere,
  });
  const { line } = guideSidebarItemVariants();

  return (
    <li ref={rowRef} style={rowStyle} className={item()}>
      <div className={line()}>
        {canEdit && (
          <SortableRowGrip
            title={title}
            isHeld={isHeld}
            gripRef={gripRef}
            gripListeners={gripListeners}
            onGripKeyDown={onGripKeyDown}
          />
        )}
        <GuideSidebarRow
          page={row}
          kind={kind}
          isChosen={id === chosenId}
          onChoose={onChoose}
        />
        {isMovingHere && (
          <span className={movingHere()}>{t('movingHere')}</span>
        )}
        {canEdit && (
          <SortableRowMoves id={id} title={title} position={position} />
        )}
      </div>
      {children}
    </li>
  );
};
