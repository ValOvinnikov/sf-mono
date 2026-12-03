import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export type TContentListPageProps = {
  tenant: TPlatformTenant;
  target: TContentListTarget;
  query: TContentListQuery;
};

export const ContentListPage = async ({
  tenant,
  target,
  query,
}: TContentListPageProps) => {
  const list = await loadContentList(tenant, target, query);

  return (
    <ContentListView
      target={target}
      query={{ ...query, page: list.page }}
      list={list}
    />
  );
};
