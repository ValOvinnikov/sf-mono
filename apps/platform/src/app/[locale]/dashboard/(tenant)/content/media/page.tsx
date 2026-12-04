import { MediaPageContent } from '@platform/components/features/content-editor/media/media-page-content';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import {
  parseMediaListQuery,
  type TMediaListSearchParams,
} from '@platform/utils/media-list-query/media-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  searchParams: Promise<TMediaListSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  await requireDashboardContentEditor();
  return pageMetadata('contentMedia');
}

export default async function DashboardMediaPage({ searchParams }: TProps) {
  const [{ tenant, viewer }, params] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return MediaPageContent({
    tenant,
    viewer,
    listQuery: parseMediaListQuery(params),
    sectionPath: adminRoutes.dashboardContent,
  });
}
