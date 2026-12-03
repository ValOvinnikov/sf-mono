import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ section: string; documentId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function DashboardContentDocumentPage({ params }: TProps) {
  const [{ tenant }, { section, documentId }] = await Promise.all([
    requireDashboardContentEditor(),
    params,
  ]);

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  return ContentEditorPage({
    tenant,
    section,
    documentId,
    listPath: adminRoutes.dashboardContent(section),
  });
}
