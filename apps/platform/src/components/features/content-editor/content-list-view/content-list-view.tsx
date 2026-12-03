import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';

export type TContentListViewProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
  authorPrompt?: TAuthorPrompt;
};

export const ContentListView = ({
  target,
  query,
  list,
  authorPrompt,
}: TContentListViewProps) => (
  <PageStack>
    <ContentListHeader
      section={target.section}
      actions={<NewContentAction target={target} authorPrompt={authorPrompt} />}
    />
    <ContentListTable target={target} query={query} list={list} />
  </PageStack>
);
