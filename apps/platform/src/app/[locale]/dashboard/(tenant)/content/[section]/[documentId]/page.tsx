import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import {
  contentListHref,
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ section: string; documentId: string }>;
  searchParams: Promise<TContentListSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function DashboardContentDocumentPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenant }, { section, documentId }, search] = await Promise.all([
    requireDashboardContentEditor(),
    params,
    searchParams,
  ]);

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  const listPath = adminRoutes.dashboardContent(section);

  return ContentEditorPage({
    tenant,
    section,
    documentId,
    listPath,
    listHref: contentListHref(listPath, parseContentListQuery(search)),
    previewHref: adminRoutes.dashboardDraftPreview(documentId),
  });
}
