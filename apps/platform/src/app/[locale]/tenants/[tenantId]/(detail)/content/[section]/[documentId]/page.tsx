import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import {
  contentListHref,
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ tenantId: string; section: string; documentId: string }>;
  searchParams: Promise<
    TContentListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function TenantContentDocumentPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId, section, documentId }, search] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  const listPath = adminRoutes.tenantContent(tenantId, section);

  return ContentEditorPage({
    context,
    section,
    documentId,
    listPath,
    listHref: contentListHref(listPath, parseContentListQuery(search)),
    language: search.language,
    previewTarget: { basePath: adminRoutes.tenantDraftPreviews(tenantId) },
  });
}
