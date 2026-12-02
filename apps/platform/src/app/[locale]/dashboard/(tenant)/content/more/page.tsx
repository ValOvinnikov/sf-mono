import { ContentMoreView } from '@platform/components/features/content-editor/content-more-view';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentMore');
}

export default async function DashboardContentMorePage() {
  await requireDashboardContentEditor();

  return <ContentMoreView sectionHref={adminRoutes.dashboardContent} />;
}
