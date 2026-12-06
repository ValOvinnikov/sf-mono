import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import {
  contentListHref,
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ documentId: string }>;
  searchParams: Promise<
    TContentListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function DashboardContentPagePage({
  params,
  searchParams,
}: TProps) {
  const [context, { documentId }, search] = await Promise.all([
    requireDashboardContentEditor(),
    params,
    searchParams,
  ]);
  const listPath = adminRoutes.dashboardContent(CONTENT_SECTION.PAGES);

  return ContentEditorPage({
    context,
    section: CONTENT_SECTION.PAGES,
    documentId,
    listPath,
    listHref: contentListHref(listPath, parseContentListQuery(search)),
    language: search.language,
    previewTarget: { basePath: adminRoutes.dashboardDraftPreviews() },
  });
}
