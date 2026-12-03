import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import {
  CONTENT_SECTION,
  SITE_DETAILS_DOCUMENT_ID,
} from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentSiteDetails');
}

export default async function DashboardSiteDetailsPage() {
  const { tenant } = await requireDashboardContentEditor();

  return ContentEditorPage({
    tenant,
    section: CONTENT_SECTION.SITE_DETAILS,
    documentId: SITE_DETAILS_DOCUMENT_ID,
    listHref: adminRoutes.dashboardContent(CONTENT_SECTION.MORE),
    previewHref: adminRoutes.dashboardDraftPreview(SITE_DETAILS_DOCUMENT_ID),
  });
}
