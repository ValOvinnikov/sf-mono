import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import {
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  searchParams: Promise<TContentListSearchParams>;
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
    page: parseContentListQuery(search).page,
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
  });
}
