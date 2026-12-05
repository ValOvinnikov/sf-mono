import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { parsePage } from '@platform/utils/pagination/pagination';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTrash');
}

export default async function DashboardContentTrashPage({
  searchParams,
}: TProps) {
  const [context, search] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return ContentTrashPage({
    context,
    paging: {
      page: parsePage(search.page),
      pageHref: adminRoutes.dashboardContentTrash,
    },
  });
}
