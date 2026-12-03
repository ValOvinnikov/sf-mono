import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export type TContentListPageProps = {
  tenant: TPlatformTenant;
  target: TContentListTarget;
  query: TContentListQuery;
  trashPath: string;
};

export const ContentListPage = async ({
  tenant,
  target,
  query,
  trashPath,
}: TContentListPageProps) => {
  const [list, trashCount] = await Promise.all([
    loadContentList(tenant, target, query),
    loadContentTrashCount(tenant.id),
  ]);

  return (
    <ContentListView
      target={target}
      query={{ ...query, page: list.page }}
      list={list}
      trash={{ count: trashCount, href: trashPath }}
    />
  );
};
