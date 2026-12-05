import { ContentTrashView } from '@platform/components/features/content-editor/content-trash-view';
import { CONTENT_LIST_PAGE_SIZE } from '@platform/constants/content-list';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadContentTrash } from '@platform/server/content-editor/load-content-trash';
import { resolveTotalPages } from '@platform/server/pagination/resolve-total-pages';
import type { TPaging } from '@platform/utils/pagination/pagination';

export type TContentTrashPageProps = {
  context: TTenantMembershipContext;
  paging: TPaging;
};

export const ContentTrashPage = async ({
  context,
  paging,
}: TContentTrashPageProps) => {
  const { tenant, viewer } = context;
  const rows = await loadContentTrash(tenant);
  resolveTotalPages({
    ...paging,
    total: rows.length,
    pageSize: CONTENT_LIST_PAGE_SIZE,
  });

  return (
    <ContentTrashView
      tenantId={tenant.id}
      rows={rows}
      access={{ canManage: viewer.canManage, isArchived: tenant.isArchived }}
      paging={paging}
    />
  );
};
