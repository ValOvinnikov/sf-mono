import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { parsePage } from '@platform/utils/pagination/pagination';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTrash');
}

export default async function TenantContentTrashPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, search] = await Promise.all([params, searchParams]);

  return ContentTrashPage({
    context: await requireContentEditor(tenantId),
    paging: {
      page: parsePage(search.page),
      pageHref: (target) => adminRoutes.tenantContentTrash(tenantId, target),
    },
  });
}
