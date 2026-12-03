import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';

export type TContentListViewProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
  trash: TContentTrashLink;
};

export const ContentListView = ({
  target,
  query,
  list,
  trash,
}: TContentListViewProps) => (
  <PageStack>
    <ContentListHeader
      section={target.section}
      actions={<NewContentAction target={target} />}
    />
    <ContentListTable target={target} query={query} list={list} trash={trash} />
  </PageStack>
);
