import { PageTreeView } from '@platform/components/features/content-editor/page-tree-view';
import { loadPageTree } from '@platform/server/content-editor/load-page-tree';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

export type TPageTreePageProps = {
  tenant: TPlatformTenant;
  listPath: string;
};

export const PageTreePage = async ({
  tenant,
  listPath,
}: TPageTreePageProps) => {
  const tree = await loadPageTree(tenant, listPath);

  return (
    <PageTreeView
      target={{ tenantId: tenant.id, listPath, isArchived: tenant.isArchived }}
      tree={tree}
    />
  );
};
