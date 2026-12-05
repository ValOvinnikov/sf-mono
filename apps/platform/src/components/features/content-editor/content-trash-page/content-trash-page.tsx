import { ContentTrashView } from '@platform/components/features/content-editor/content-trash-view';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadContentTrash } from '@platform/server/content-editor/load-content-trash';

export type TContentTrashPageProps = {
  context: TTenantMembershipContext;
  page: number;
  listPath: string;
};

export const ContentTrashPage = async ({
  context,
  page,
  listPath,
}: TContentTrashPageProps) => {
  const { tenant, viewer } = context;
  const rows = await loadContentTrash(tenant);

  return (
    <ContentTrashView
      tenantId={tenant.id}
      rows={rows}
      access={{ canManage: viewer.canManage, isArchived: tenant.isArchived }}
      paging={{ page, listPath }}
    />
  );
};
