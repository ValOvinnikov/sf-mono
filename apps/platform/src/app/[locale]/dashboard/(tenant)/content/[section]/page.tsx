import { ContentListPage } from '@platform/components/features/content-editor/content-list-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import {
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ section: string }>;
  searchParams: Promise<
    TContentListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentList');
}

export default async function DashboardContentListPage({
  params,
  searchParams,
}: TProps) {
  const [context, { section }, search] = await Promise.all([
    requireDashboardContentEditor(),
    params,
    searchParams,
  ]);

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  return ContentListPage({
    context,
    target: {
      tenantId: context.tenant.id,
      section,
      listPath: adminRoutes.dashboardContent(section),
    },
    query: parseContentListQuery(search),
    language: search.language,
    trashPath: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
    morePath: adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
  });
}
