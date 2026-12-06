'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeGripSpacer } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-grip-spacer/page-tree-grip-spacer';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { usePageTreeOpenContext } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-open/page-tree-open-context';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { ShowMoreRow } from '@platform/components/features/content-editor/page-tree-view/components/show-more-row/show-more-row';
import { useSubPageBatch } from '@platform/components/features/content-editor/page-tree-view/components/show-more-row/use-sub-page-batch';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type {
  TPageTreeRow,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

export type TFixedPageItemProps = {
  row: TPageTreeRow;
  target: TPageTreeViewTarget;
  depth: number;
};

export const FixedPageItem = ({ row, target, depth }: TFixedPageItemProps) => {
  const t = useTranslations('pageTree');
  const titleOf = usePageTreeTitle();
  const { id, type, status, children } = row;
  const open = usePageTreeOpenContext();
  const isOpen = open.isOpen(id);
  const { listRef, shownRows, hiddenRows, showMore } =
    useSubPageBatch(children);
  const { tenantId, listPath, isArchived, hasLanguages } = target;
  const title = titleOf(row);
  const countKey = `childCounts.${type}`;
  const hasMenu = !isArchived && !isPermanentContentType(type);

  return (
    <li>
      <Collapsible.Root
        open={isOpen}
        onOpenChange={(next) => open.setIsOpen(id, next)}
      >
        <PageTreeLine
          row={row}
          depth={depth}
          hasLanguages={hasLanguages}
          heading={{
            detail: t.has(countKey)
              ? t(countKey, { count: children.length })
              : undefined,
          }}
          leading={
            <>
              <PageTreeGripSpacer />
              <PageTreeToggle
                title={title}
                isOpen={isOpen}
                hasChildren={hasArrayGotItems(children)}
              />
            </>
          }
          actions={
            hasMenu && (
              <ContentRowMenu
                target={{ tenantId, section: CONTENT_SECTION.PAGES, listPath }}
                document={{ id, type, title, status }}
              />
            )
          }
        />
        <Collapsible.Panel>
          <ul
            ref={listRef}
            className={pageTreeListVariants({ isNested: true })}
          >
            {shownRows.map((child) => (
              <FixedPageItem
                key={child.id}
                row={child}
                target={target}
                depth={depth + 1}
              />
            ))}
            {hasArrayGotItems(hiddenRows) && (
              <ShowMoreRow depth={depth + 1} onShowMore={showMore} />
            )}
          </ul>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};
