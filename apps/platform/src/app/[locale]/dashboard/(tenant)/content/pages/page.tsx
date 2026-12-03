import { PageTreePage } from '@platform/components/features/content-editor/page-tree-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentPages');
}

export default async function DashboardContentPagesPage() {
  const { tenant } = await requireDashboardContentEditor();

  return PageTreePage({
    tenant,
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
  });
}
