import { PageTreePage } from '@platform/components/features/content-editor/page-tree-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentPages');
}

export default async function TenantContentPagesPage({ params }: TProps) {
  const { tenantId } = await params;
  const { tenant } = await requireContentEditor(tenantId);

  return PageTreePage({
    tenant,
    listPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.PAGES),
  });
}
