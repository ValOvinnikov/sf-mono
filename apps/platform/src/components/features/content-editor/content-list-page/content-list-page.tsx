import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import type { TEditableContentSection } from '@platform/constants/content-editor';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getLocale } from 'next-intl/server';

export type TContentListPageProps = {
  tenant: TPlatformTenant;
  section: TEditableContentSection;
  query: TContentListQuery;
  listPath: string;
};

export const ContentListPage = async ({
  tenant,
  section,
  query,
  listPath,
}: TContentListPageProps) => {
  const locale = await getLocale();
  const list = await loadContentList(tenant, {
    section,
    query,
    listPath,
    locale,
  });

  return (
    <ContentListView
      tenantId={tenant.id}
      section={section}
      listPath={listPath}
      query={{ ...query, page: list.page }}
      list={list}
    />
  );
};
