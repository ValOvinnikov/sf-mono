'use client';

import type { TPageTreeBrowser } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/use-page-tree-browser';
import { usePageTreeSummary } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/use-page-tree-summary';
import { PageTreeFooter } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-footer/page-tree-footer';
import { PageTreeRows } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-rows/page-tree-rows';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type {
  TPageTree,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { useShownAddedPages } from './use-shown-added-pages';

export type TPageTreeListProps = {
  target: TPageTreeViewTarget;
  tree: TPageTree;
  browser: TPageTreeBrowser;
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  trash: TContentTrashLink;
};

export const PageTreeList = ({
  target,
  tree,
  browser,
  translationLanguage,
  trash,
}: TPageTreeListProps) => {
  const added = useShownAddedPages({
    forest: tree.added,
    target,
    sort: browser.sort,
    page: browser.page,
  });
  const { summary, shownPage, totalPages } = usePageTreeSummary(browser, added);

  return (
    <>
      <PageTreeRows
        target={target}
        tree={tree}
        browser={browser}
        added={added}
        translationLanguage={translationLanguage}
      />
      <PageTreeFooter
        summary={summary}
        trash={trash}
        paging={{
          page: shownPage,
          totalPages,
          onPageChange: browser.setPage,
        }}
        onClear={browser.isFound ? browser.clear : undefined}
      />
    </>
  );
};
