'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { Menu } from '@base-ui/react/menu';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
  useSortableRows,
} from '@platform/components/shared/sortable-rows';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { addedPageItemVariants } from './added-page-item-variants';

export type TAddedPageItemProps = {
  row: TPageTreeRow;
  depth: number;
  position: { index: number; total: number };
  children?: ReactNode;
};

export const AddedPageItem = ({
  row,
  depth,
  position,
  children,
}: TAddedPageItemProps) => {
  const t = useTranslations('pageTree');
  const { target, canAddSubPage, isOpen, setIsOpen, addSubPage, isAdding } =
    useAddedPagesContext();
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
  const { id, status, children: subPages } = row;
  const { tenantId, listPath, isArchived } = target;
  const hasSubPages = hasArrayGotItems(subPages);
  const isMovingHere = nestTargetId === id;
  const isExpanded = isOpen(id);
  const classes = addedPageItemVariants({
    isPlaceholder,
    isHeld,
    isMovingHere,
  });

  return (
    <li ref={rowRef} style={rowStyle} className={classes.item()}>
      <Collapsible.Root
        open={isExpanded}
        onOpenChange={(next) => setIsOpen(id, next)}
      >
        <PageTreeLine
          row={row}
          title={title}
          depth={depth}
          detail={
            hasSubPages
              ? t('childCounts.page_landing', { count: subPages.length })
              : undefined
          }
          isLocked={false}
          leading={
            <>
              {!isArchived && (
                <SortableRowGrip
                  title={title}
                  isHeld={isHeld}
                  gripRef={gripRef}
                  gripListeners={gripListeners}
                  onGripKeyDown={onGripKeyDown}
                />
              )}
              <PageTreeToggle
                title={title}
                isOpen={isExpanded}
                hasChildren={hasSubPages}
              />
            </>
          }
          note={
            isMovingHere && (
              <span className={classes.movingHere()}>{t('movingHere')}</span>
            )
          }
          actions={
            !isArchived && (
              <>
                <SortableRowMoves id={id} title={title} position={position} />
                <ContentRowMenu
                  target={{
                    tenantId,
                    section: CONTENT_SECTION.PAGES,
                    listPath,
                  }}
                  documentId={id}
                  title={title}
                  status={status}
                >
                  {!hasSubPages && canAddSubPage(id) && (
                    <Menu.Item
                      className={menuSurfaceVariants().item()}
                      disabled={isAdding}
                      onClick={() => addSubPage(id)}
                    >
                      {t('addSubPage')}
                    </Menu.Item>
                  )}
                </ContentRowMenu>
              </>
            )
          }
        />
        <Collapsible.Panel>{children}</Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};
