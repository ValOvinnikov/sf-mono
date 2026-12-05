import type { TContentListViewProps } from '@platform/components/features/content-editor/content-list-view/content-list-view';
import { NewTemplateAction } from '@platform/components/features/content-editor/template-list-page/components/new-template-action/new-template-action';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_TEMPLATE_LIST_PATH,
  mockTemplateListPage,
  mockTemplateListQuery,
  mockTemplateListTarget,
} from '@platform/testing/content-editor/template-list-fixtures';
import type { TTemplateListRow } from '@platform/utils/template-list-page/template-list-page';

export const mockTemplateListViewProps = (
  rows: TTemplateListRow[],
): TContentListViewProps => {
  const target = mockTemplateListTarget();
  const list = mockTemplateListPage(rows);

  return {
    target,
    query: mockTemplateListQuery(),
    list,
    trash: mockContentTrashLink(),
    actions: (
      <NewTemplateAction
        tenantId={target.tenantId}
        listPath={MOCK_TEMPLATE_LIST_PATH}
        copySources={list.copySources}
      />
    ),
  };
};
