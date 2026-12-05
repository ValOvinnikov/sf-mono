import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { AddedPages } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages';
import { FixedPages } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages';
import { PageTreeColumns } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-columns/page-tree-columns';
import {
  PageTreeFilter,
  type TPageTreeFilter,
} from '@platform/components/features/content-editor/page-tree-view/components/page-tree-filter/page-tree-filter';
import { PageTreeFooter } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-footer/page-tree-footer';
import { PageTreeGroup } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-group/page-tree-group';
import { Card } from '@platform/components/shared/card';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { PageStack } from '@platform/components/shared/page-stack';
import { Text } from '@platform/components/shared/text';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { countPageTreeRows } from '@platform/utils/count-page-tree-rows/count-page-tree-rows';
import type {
  TPageTree,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { pageTreeViewVariants } from './page-tree-view-variants';

export type TPageTreeViewProps = {
  target: TPageTreeViewTarget;
  tree: TPageTree;
  trash: TContentTrashLink;
  filter?: TPageTreeFilter;
};

export const PageTreeView = ({
  target,
  tree,
  trash,
  filter,
}: TPageTreeViewProps) => {
  const t = useTranslations('pageTree');
  const tEditor = useTranslations('contentEditor');
  const tLanguage = useTranslations('languageNames');
  const { tenantId, listPath, isArchived, hasLanguages, isFiltered } = target;
  const { site, added, legal } = tree;
  const pageCount = countPageTreeRows(tree);
  const isShown = (rows: readonly unknown[]) =>
    !isFiltered || hasArrayGotItems(rows);

  return (
    <PageStack>
      <ContentListHeader
        section={CONTENT_SECTION.PAGES}
        actions={
          isArchived ? undefined : (
            <NewContentAction
              target={{ tenantId, section: CONTENT_SECTION.PAGES, listPath }}
            />
          )
        }
      />
      {filter && <PageTreeFilter filter={filter} listPath={listPath} />}
      <Card className={pageTreeViewVariants({ hasLanguages })}>
        <PageTreeColumns hasLanguages={hasLanguages} />
        {isShown(site) && (
          <PageTreeGroup title={t(`groups.${PAGE_TREE_GROUP.SITE}`)}>
            <FixedPages rows={site} target={target} />
          </PageTreeGroup>
        )}
        {isShown(added) && (
          <PageTreeGroup title={t(`groups.${PAGE_TREE_GROUP.ADDED}`)}>
            <LiveRegionProvider>
              <AddedPages forest={added} target={target} />
            </LiveRegionProvider>
          </PageTreeGroup>
        )}
        {isShown(legal) && (
          <PageTreeGroup title={t(`groups.${PAGE_TREE_GROUP.LEGAL}`)}>
            <FixedPages rows={legal} target={target} />
          </PageTreeGroup>
        )}
        {isFiltered && filter && pageCount === 0 && (
          <Text variant="hint">
            {tEditor('everythingTranslated', {
              language: tLanguage(filter.language),
            })}
          </Text>
        )}
        <PageTreeFooter pageCount={pageCount} trash={trash} />
      </Card>
      <Text variant="hint">{t('note')}</Text>
    </PageStack>
  );
};
