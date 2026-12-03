import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ tenantId: string; section: string; documentId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function TenantContentDocumentPage({ params }: TProps) {
  const { tenantId, section, documentId } = await params;
  const { tenant } = await requireContentEditor(tenantId);

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  return ContentEditorPage({
    tenant,
    section,
    documentId,
    sectionHref: (section) => adminRoutes.tenantContent(tenantId, section),
  });
}
