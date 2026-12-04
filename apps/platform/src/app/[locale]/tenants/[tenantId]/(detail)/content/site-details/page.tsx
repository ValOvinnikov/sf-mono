import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import {
  CONTENT_SECTION,
  SITE_DETAILS_DOCUMENT_ID,
} from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentSiteDetails');
}

export default async function TenantSiteDetailsPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, { language }] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);

  const listPath = adminRoutes.tenantContent(tenantId, CONTENT_SECTION.MORE);

  return ContentEditorPage({
    context,
    language,
    section: CONTENT_SECTION.SITE_DETAILS,
    documentId: SITE_DETAILS_DOCUMENT_ID,
    listPath,
    listHref: listPath,
    previewHref: adminRoutes.tenantDraftPreview(
      tenantId,
      SITE_DETAILS_DOCUMENT_ID,
    ),
  });
}
