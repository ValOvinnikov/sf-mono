import { ContentListHeader } from '@platform/components/features/content-editor/content-list-view/components/content-list-header/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/content-list-view/components/new-content-action/new-content-action';
import { PageStack } from '@platform/components/shared/page-stack';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';

export type TContentListViewProps = {
  tenantId: string;
  section: TEditableContentSection;
  listPath: string;
  query: TContentListQuery;
  list: TContentListPage;
};

export const ContentListView = ({
  tenantId,
  section,
  listPath,
  query,
  list,
}: TContentListViewProps) => (
  <PageStack>
    <ContentListHeader
      section={section}
      actions={
        <NewContentAction
          tenantId={tenantId}
          section={section}
          types={CONTENT_SECTION_EDITORS[section].types}
          listPath={listPath}
        />
      }
    />
    <ContentListTable
      tenantId={tenantId}
      section={section}
      listPath={listPath}
      query={query}
      list={list}
    />
  </PageStack>
);
