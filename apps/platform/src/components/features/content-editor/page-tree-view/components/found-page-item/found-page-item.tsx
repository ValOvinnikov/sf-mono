'use client';

import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { OpenGuideItem } from '@platform/components/features/content-editor/page-tree-view/components/open-guide-item/open-guide-item';
import { PageTreeGripSpacer } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-grip-spacer/page-tree-grip-spacer';
import { PageTreeLine } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { PAGE_PATH_SEPARATOR } from '@platform/constants/page-tree';
import type { TPageTreeViewTarget } from '@platform/utils/page-tree/page-tree';
import type { TFoundPage } from '@platform/utils/page-tree-browse/page-tree-browse';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export type TFoundPageItemProps = {
  found: TFoundPage;
  target: TPageTreeViewTarget;
};

export const FoundPageItem = ({
  found: { row, ancestors },
  target,
}: TFoundPageItemProps) => {
  const titleOf = usePageTreeTitle();
  const { id, type, status, href, isGuide } = row;
  const { tenantId, listPath, isArchived, hasLanguages } = target;

  return (
    <li>
      <PageTreeLine
        row={row}
        depth={0}
        hasLanguages={hasLanguages}
        heading={{
          path: hasArrayGotItems(ancestors)
            ? ancestors.map(titleOf).join(PAGE_PATH_SEPARATOR)
            : undefined,
        }}
        leading={
          <>
            <PageTreeGripSpacer />
            <span className={pageTreeToggleVariants().spacer()} />
          </>
        }
        actions={
          !isArchived &&
          !isPermanentContentType(type) && (
            <ContentRowMenu
              target={{ tenantId, section: CONTENT_SECTION.PAGES, listPath }}
              document={{ id, type, title: titleOf(row), status }}
            >
              {isGuide && <OpenGuideItem href={href} />}
            </ContentRowMenu>
          )
        }
      />
    </li>
  );
};
