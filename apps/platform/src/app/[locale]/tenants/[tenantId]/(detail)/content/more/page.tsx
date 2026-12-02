import { ContentMoreView } from '@platform/components/features/content-editor/content-more-view';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentMore');
}

export default async function TenantContentMorePage({ params }: TProps) {
  const { tenantId } = await params;
  await requireContentEditor(tenantId);

  return (
    <ContentMoreView
      sectionHref={(section) => adminRoutes.tenantContent(tenantId, section)}
    />
  );
}
