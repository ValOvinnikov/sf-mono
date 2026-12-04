'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { Menu } from '@base-ui/react/menu';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { usePageSiblingRow } from '@platform/components/features/content-editor/page-sibling-rows';
import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeGripSpacer } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-grip-spacer/page-tree-grip-spacer';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { LinkButton } from '@platform/components/shared/link-button';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import {
  SortableRowGrip,
  SortableRowMoves,
  type TSortableRowPosition,
} from '@platform/components/shared/sortable-rows';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { asGuideRow, guidePages } from '@platform/utils/guide/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { SIZE } from '@shinefold/config';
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
          detail={detail}
          leading={
            <>
              {isArchived ? (
                <PageTreeGripSpacer />
              ) : (
                <SortableRowGrip {...grip} />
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
