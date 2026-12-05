import { PageTreePage } from '@platform/components/features/content-editor/page-tree-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import type { TContentListSearchParams } from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentPages');
}

type TProps = {
  searchParams: Promise<
    TContentLanguageSearchParams & TContentListSearchParams
  >;
};

export default async function DashboardContentPagesPage({
  searchParams,
}: TProps) {
  const [context, { language, status }] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return PageTreePage({
    context,
    language,
    status,
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
    trashPath: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
  });
}
