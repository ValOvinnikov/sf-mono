'use client';

import { Tabs } from '@base-ui/react/tabs';
import { toContentStatusFilter } from '@platform/components/features/content-editor/content-list-filter';
import { PageCategories } from '@platform/components/features/content-editor/page-tree-view/components/page-categories/page-categories';
import { PageTreeColumns } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-columns/page-tree-columns';
import { PageTreeFooter } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-footer/page-tree-footer';
import { PageTreeOpenContext } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-open/page-tree-open-context';
import { usePageTreeOpen } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-open/use-page-tree-open';
import { PageTreeRows } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-rows/page-tree-rows';
import { PageTreeToolbar } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toolbar/page-tree-toolbar';
import { pageTreeViewVariants } from '@platform/components/features/content-editor/page-tree-view/page-tree-view-variants';
import { Card } from '@platform/components/shared/card';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type { TPageTreeViewTarget } from '@platform/utils/page-tree/page-tree';
import { toPageTreeGroup } from '@platform/utils/page-tree-group/page-tree-group';
import { useTranslations } from 'next-intl';

import { pageTreeBrowserVariants } from './page-tree-browser-variants';
import {
  type TPageTreeBrowserInput,
  usePageTreeBrowser,
} from './use-page-tree-browser';
import { usePageTreeSummary } from './use-page-tree-summary';

export type TPageTreeBrowserProps = Omit<TPageTreeBrowserInput, 'listPath'> & {
  target: TPageTreeViewTarget;
  trash: TContentTrashLink;
};

export const PageTreeBrowser = ({
  target,
  trash,
  ...input
}: TPageTreeBrowserProps) => {
  const tList = useTranslations('contentList');
  const { tree } = input;
  const browser = usePageTreeBrowser({ ...input, listPath: target.listPath });
  const open = usePageTreeOpen(target.tenantId);
  const { summary, shownPage, totalPages } = usePageTreeSummary(tree, browser);
  const { group, search, status, sort, isFound } = browser;
  const classes = pageTreeBrowserVariants();

  return (
    <Tabs.Root
      value={group}
      onValueChange={(value) =>
        browser.chooseGroup(toPageTreeGroup(String(value)))
      }
      className={classes.root()}
    >
      <PageCategories tree={tree} />
      <Tabs.Panel value={group} className={classes.panel()}>
        <PageTreeToolbar
          search={search}
          onSearch={browser.find}
          statusFilter={toContentStatusFilter(
            tList,
            browser.statuses,
            status,
            browser.counts,
          )}
          onStatus={browser.chooseStatus}
          sort={
            group === PAGE_TREE_GROUP.ADDED && !isFound
              ? { value: sort, onChange: browser.chooseSort }
              : undefined
          }
        />
        <Card
          className={pageTreeViewVariants({
            hasLanguages: target.hasLanguages,
          })}
        >
          <PageTreeColumns hasLanguages={target.hasLanguages} />
          <PageTreeOpenContext value={open}>
            <PageTreeRows
              target={target}
              tree={tree}
              browser={browser}
              translationLanguage={input.translationLanguage}
            />
          </PageTreeOpenContext>
          <PageTreeFooter
            summary={summary}
            trash={trash}
            paging={{
              page: shownPage,
              totalPages,
              onPageChange: browser.setPage,
            }}
            onClear={isFound ? browser.clear : undefined}
          />
        </Card>
      </Tabs.Panel>
    </Tabs.Root>
  );
};
