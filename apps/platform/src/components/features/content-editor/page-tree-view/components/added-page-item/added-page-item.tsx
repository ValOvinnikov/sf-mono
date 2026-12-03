'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import { Collapsible } from '@base-ui/react/collapsible';
import { Menu } from '@base-ui/react/menu';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { Icon } from '@platform/components/shared/icon';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  SortableRowMoves,
  useSortableRow,
  useSortableRows,
} from '@platform/components/shared/sortable-rows';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ICON_SIZE } from '@platform/constants/icon';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ICONS } from '@shinefold/config';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { addedPageItemVariants } from './added-page-item-variants';

export type TAddedPageItemProps = {
  row: TPageTreeRow;
  position: { index: number; total: number };
  children?: ReactNode;
};

export const AddedPageItem = ({
  row,
  position,
  children,
}: TAddedPageItemProps) => {
  const t = useTranslations('pageTree');
  const tRows = useTranslations('sortableRows');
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
  const { id, children: subPages } = row;
  const { tenantId, listPath, isArchived } = target;
  const hasSubPages = hasArrayGotItems(subPages);
  const isMovingHere = nestTargetId === id;
  const isExpanded = isOpen(id);
  const reorderLabel = tRows('reorder', { title });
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
          detail={
            hasSubPages
              ? t('childCounts.page_landing', { count: subPages.length })
              : undefined
          }
          isLocked={false}
          leading={
            <>
              {!isArchived && (
                <BaseButton
                  ref={gripRef}
                  {...gripListeners}
                  onKeyDown={onGripKeyDown}
                  aria-label={reorderLabel}
                  aria-pressed={isHeld}
                  title={reorderLabel}
                  className={classes.grip()}
                >
                  <Icon name={ICONS.GRIP} size={ICON_SIZE.SM} />
                </BaseButton>
              )}
              <PageTreeToggle
                title={title}
                isOpen={isExpanded}
                hasChildren={hasSubPages}
              />
            </>
          }
          trailing={
            !isArchived && (
              <>
                {isMovingHere && (
                  <span className={classes.movingHere()}>
                    {t('movingHere')}
                  </span>
                )}
                <SortableRowMoves id={id} title={title} position={position} />
                <ContentRowMenu
                  target={{
                    tenantId,
                    section: CONTENT_SECTION.PAGES,
                    listPath,
                  }}
                  documentId={id}
                  title={title}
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
