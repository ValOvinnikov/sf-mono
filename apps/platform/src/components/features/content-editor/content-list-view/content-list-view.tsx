import { ContentListHeader } from '@platform/components/features/content-editor/content-list-view/components/content-list-header/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/content-list-view/components/new-content-action/new-content-action';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';

export type TContentListViewProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
};

export const ContentListView = ({
  target,
  query,
  list,
}: TContentListViewProps) => (
  <PageStack>
    <ContentListHeader
      section={target.section}
      actions={<NewContentAction target={target} />}
    />
    <ContentListTable target={target} query={query} list={list} />
  </PageStack>
);
