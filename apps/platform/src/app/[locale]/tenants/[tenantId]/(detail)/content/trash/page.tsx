import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import {
  parseContentListQuery,
  type TContentListSearchParams,
} from '@platform/utils/content-list-query/content-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TContentListSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTrash');
}

export default async function TenantContentTrashPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, search] = await Promise.all([params, searchParams]);

  return ContentTrashPage({
    context: await requireContentEditor(tenantId),
    page: parseContentListQuery(search).page,
    listPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.TRASH),
  });
}
