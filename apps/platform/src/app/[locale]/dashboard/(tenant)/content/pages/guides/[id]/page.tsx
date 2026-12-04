import { GuideBuilderPage } from '@platform/components/features/content-editor/guide-builder-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TGuideSearchParams } from '@platform/constants/guide';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<TGuideSearchParams & TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentGuide');
}

export default async function DashboardContentGuidePage({
  params,
  searchParams,
}: TProps) {
  const [context, { id }, search] = await Promise.all([
    requireDashboardContentEditor(),
    params,
    searchParams,
  ]);

  return GuideBuilderPage({
    context,
    guideId: id,
    pagesPath: adminRoutes.dashboardContent(CONTENT_SECTION.PAGES),
    search,
  });
}
