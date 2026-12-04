import { MediaPageContent } from '@platform/components/features/content-editor/media/media-page-content';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import {
  parseMediaListQuery,
  type TMediaListSearchParams,
} from '@platform/utils/media-list-query/media-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TMediaListSearchParams>;
};

export async function generateMetadata({
  params,
}: Pick<TProps, 'params'>): Promise<Metadata> {
  const { tenantId } = await params;
  await requireContentEditor(tenantId);
  return pageMetadata('contentMedia');
}

export default async function TenantMediaPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, query] = await Promise.all([params, searchParams]);
  const { tenant, viewer } = await requireContentEditor(tenantId);

  return MediaPageContent({
    tenant,
    viewer,
    listQuery: parseMediaListQuery(query),
    sectionPath: (section) => adminRoutes.tenantContent(tenantId, section),
  });
}
