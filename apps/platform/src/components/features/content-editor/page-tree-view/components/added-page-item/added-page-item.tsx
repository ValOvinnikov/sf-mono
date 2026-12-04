'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { Menu } from '@base-ui/react/menu';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { pageSiblingRowVariants } from '@platform/components/features/content-editor/page-sibling-rows';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { LinkButton } from '@platform/components/shared/link-button';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
  useSortableRows,
} from '@platform/components/shared/sortable-rows';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { asGuideRow, guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { SIZE } from '@shinefold/config';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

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
  const tGuide = useTranslations('guide');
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
  const { tenantId, listPath, isArchived } = target;
  const { id, isGuide } = row;
  const shownRow = isGuide ? asGuideRow(row, listPath) : row;
  const { status, href, children: subPages } = shownRow;
  const hasSubPages = hasArrayGotItems(subPages);
  const detail = isGuide
    ? tGuide('pageCount', { count: guidePages(row).length })
    : hasSubPages
      ? t('childCounts.page_landing', { count: subPages.length })
      : undefined;
  const isMovingHere = nestTargetId === id;
  const isExpanded = isOpen(id);
  const classes = pageSiblingRowVariants({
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
          row={shownRow}
          depth={depth}
          detail={detail}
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
                {isGuide && (
                  <LinkButton
                    href={href}
                    buttonStyle={{
                      variant: BUTTON_VARIANT.SECONDARY,
                      size: SIZE.SM,
                    }}
                    ariaLabel={tGuide('openGuideAriaLabel', { title })}
                  >
                    {tGuide('openGuide')}
                  </LinkButton>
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
                  status={status}
                >
                  {!isGuide && !hasSubPages && canAddSubPage(id) && (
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
