import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import {
  PageTreeBrowser,
  type TPageTreeBrowserProps,
} from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/page-tree-browser';
import { PageStack } from '@platform/components/shared/page-stack';
import { Text } from '@platform/components/shared/text';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { useTranslations } from 'next-intl';

export type TPageTreeViewProps = TPageTreeBrowserProps;

export const PageTreeView = (props: TPageTreeViewProps) => {
  const t = useTranslations('pageTree');
  const { tenantId, listPath, isArchived } = props.target;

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
      <PageTreeBrowser {...props} />
      <Text variant="hint">{t('note')}</Text>
    </PageStack>
  );
};
