'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { PageTreeToggle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TFixedPageItemProps = {
  row: TPageTreeRow;
  target: TPageTreeTarget;
  depth: number;
};

export const FixedPageItem = ({ row, target, depth }: TFixedPageItemProps) => {
  const t = useTranslations('pageTree');
  const titleOf = usePageTreeTitle();
  const [isOpen, setIsOpen] = useState(false);
  const { id, type, status, children } = row;
  const { tenantId, listPath, isArchived } = target;
  const title = titleOf(row);
  const countKey = `childCounts.${type}`;
  const hasMenu = !isArchived && !isPermanentContentType(type);

  return (
    <li>
      <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>
        <PageTreeLine
          row={row}
          title={title}
          depth={depth}
          detail={
            t.has(countKey)
              ? t(countKey, { count: children.length })
              : undefined
          }
          isLocked={type === LOCKED_PAGE_TYPE}
          leading={
            <PageTreeToggle
              title={title}
              isOpen={isOpen}
              hasChildren={hasArrayGotItems(children)}
            />
          }
          actions={
            hasMenu && (
              <ContentRowMenu
                target={{ tenantId, section: CONTENT_SECTION.PAGES, listPath }}
                documentId={id}
                title={title}
                status={status}
              />
            )
          }
        />
        <Collapsible.Panel>
          <ul className={pageTreeListVariants({ isNested: true })}>
            {children.map((child) => (
              <FixedPageItem
                key={child.id}
                row={child}
                target={target}
                depth={depth + 1}
              />
            ))}
          </ul>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};
