import { PageTreePage } from '@platform/components/features/content-editor/page-tree-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import type { TContentListSearchParams } from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<
    TContentLanguageSearchParams & TContentListSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentPages');
}

export default async function TenantContentPagesPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, { language, status }] = await Promise.all([
    params,
    searchParams,
  ]);
  const context = await requireContentEditor(tenantId);

  return PageTreePage({
    context,
    language,
    status,
    listPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.PAGES),
    trashPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.TRASH),
  });
}
