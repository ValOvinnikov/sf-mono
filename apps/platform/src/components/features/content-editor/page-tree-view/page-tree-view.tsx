import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { AddedPages } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages';
import { FixedPages } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages';
import { Card } from '@platform/components/shared/card';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { PageStack } from '@platform/components/shared/page-stack';
import { Text } from '@platform/components/shared/text';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import type {
  TPageTree,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useTranslations } from 'next-intl';

export type TPageTreeViewProps = {
  target: TPageTreeTarget;
  tree: TPageTree;
};

export const PageTreeView = ({ target, tree }: TPageTreeViewProps) => {
  const t = useTranslations('pageTree');
  const { tenantId, listPath, isArchived } = target;
  const { site, added, legal } = tree;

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
      <Card>
        <Card.Header title={t(`groups.${PAGE_TREE_GROUP.SITE}`)} />
        <Card.Body>
          <FixedPages rows={site} target={target} />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t(`groups.${PAGE_TREE_GROUP.ADDED}`)} />
        <Card.Body>
          <LiveRegionProvider>
            <AddedPages forest={added} target={target} />
          </LiveRegionProvider>
        </Card.Body>
      </Card>
      <Card>
        <Card.Header title={t(`groups.${PAGE_TREE_GROUP.LEGAL}`)} />
        <Card.Body>
          <FixedPages rows={legal} target={target} />
        </Card.Body>
      </Card>
      <Text variant="hint">{t('note')}</Text>
    </PageStack>
  );
};
