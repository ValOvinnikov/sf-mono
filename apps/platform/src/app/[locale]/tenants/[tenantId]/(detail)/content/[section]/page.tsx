import { ContentListPage } from '@platform/components/features/content-editor/content-list-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import {
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

type TProps = {
  params: Promise<{ tenantId: string; section: string }>;
  searchParams: Promise<
    TContentListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentList');
}

export default async function TenantContentListPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId, section }, search] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);
  const { tenant } = context;

  if (!isContentDocumentSection(section)) {
    notFound();
  }

  return ContentListPage({
    context,
    target: {
      tenantId: tenant.id,
      section,
      listPath: adminRoutes.tenantContent(tenantId, section),
    },
    query: parseContentListQuery(search),
    language: search.language,
    trashPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.TRASH),
    morePath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.MORE),
  });
}
