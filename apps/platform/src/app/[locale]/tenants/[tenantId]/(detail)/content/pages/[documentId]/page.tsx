import { ContentEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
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
  params: Promise<{ tenantId: string; documentId: string }>;
  searchParams: Promise<
    TContentListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentEditor');
}

export default async function TenantContentPagePage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId, documentId }, search] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);
  const listPath = adminRoutes.tenantContent(tenantId, CONTENT_SECTION.PAGES);

  return ContentEditorPage({
    context,
    section: CONTENT_SECTION.PAGES,
    documentId,
    listPath,
    listHref: contentListHref(listPath, parseContentListQuery(search)),
    language: search.language,
    previewTarget: { basePath: adminRoutes.tenantDraftPreviews(tenantId) },
  });
}
