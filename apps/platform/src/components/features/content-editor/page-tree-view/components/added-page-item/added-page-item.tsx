'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { Menu } from '@base-ui/react/menu';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { usePageSiblingRow } from '@platform/components/features/content-editor/page-sibling-rows';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeGripSpacer } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-grip-spacer/page-tree-grip-spacer';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  SortableRowGrip,
  SortableRowMoves,
  type TSortableRowPosition,
} from '@platform/components/shared/sortable-rows';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { Link } from '@platform/i18n/navigation';
import { asGuideRow, guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

export type TAddedPageItemProps = {
  row: TPageTreeRow;
  depth: number;
  position: TSortableRowPosition;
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
  const { title, isMovingHere, rowRef, rowStyle, classes, grip } =
    usePageSiblingRow(row);
  const { tenantId, listPath, isArchived, hasLanguages, isFiltered } = target;
  const { id, type, isGuide, parentId } = row;
  const canMove =
    !isArchived && !isFiltered && Boolean(parentId) && !isUntranslatedPage(row);
  const shownRow = isGuide ? asGuideRow(row, listPath) : row;
  const { status, href, children: subPages } = shownRow;
  const hasSubPages = hasArrayGotItems(subPages);
  const detail = isGuide
    ? tGuide('pageCount', { count: guidePages(row).length })
    : hasSubPages
      ? t('childCounts.page_landing', { count: subPages.length })
      : undefined;
  const isExpanded = isOpen(id);

  return (
    <li ref={rowRef} style={rowStyle} className={classes.item()}>
      <Collapsible.Root
        open={isExpanded}
        onOpenChange={(next) => setIsOpen(id, next)}
      >
        <PageTreeLine
          row={shownRow}
          depth={depth}
          hasLanguages={hasLanguages}
          detail={detail}
          leading={
            <>
              {canMove ? <SortableRowGrip {...grip} /> : <PageTreeGripSpacer />}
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
                {canMove && (
                  <SortableRowMoves id={id} title={title} position={position} />
                )}
                <ContentRowMenu
                  target={{
                    tenantId,
                    section: CONTENT_SECTION.PAGES,
                    listPath,
                  }}
                  documentId={id}
                  type={type}
                  title={title}
                  status={status}
                >
                  {isGuide && (
                    <Menu.LinkItem
                      closeOnClick={true}
                      className={menuSurfaceVariants().item()}
                      render={<Link href={href} />}
                    >
                      {tGuide('openGuide')}
                    </Menu.LinkItem>
                  )}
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
