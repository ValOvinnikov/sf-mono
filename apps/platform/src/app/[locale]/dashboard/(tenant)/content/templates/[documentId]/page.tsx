import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ documentId: string }>;
  searchParams: Promise<TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTemplates');
}

export default async function DashboardContentTemplatePage({
  params,
  searchParams,
}: TProps) {
  const [context, { documentId }, { language }] = await Promise.all([
    requireDashboardContentEditor(),
    params,
    searchParams,
  ]);
  const listPath = adminRoutes.dashboardContent(CONTENT_SECTION.TEMPLATES);

  return ContentEditorPage({
    context,
    section: CONTENT_SECTION.TEMPLATES,
    documentId,
    listPath,
    listHref: listPath,
    language,
    previewHref: adminRoutes.dashboardDraftPreview(documentId),
    previewHrefOf: adminRoutes.dashboardDraftPreview,
  });
}
