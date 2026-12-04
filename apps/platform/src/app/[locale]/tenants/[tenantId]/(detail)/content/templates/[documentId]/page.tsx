import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string; documentId: string }>;
  searchParams: Promise<TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTemplates');
}

export default async function TenantContentTemplatePage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId, documentId }, { language }] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);
  const listPath = adminRoutes.tenantContent(
    tenantId,
    CONTENT_SECTION.TEMPLATES,
  );

  return ContentEditorPage({
    context,
    section: CONTENT_SECTION.TEMPLATES,
    documentId,
    listPath,
    listHref: listPath,
    language,
    previewHref: adminRoutes.tenantDraftPreview(tenantId, documentId),
    previewHrefOf: (sampleId) =>
      adminRoutes.tenantDraftPreview(tenantId, sampleId),
  });
}
