import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTrash');
}

export default async function TenantContentTrashPage({ params }: TProps) {
  const { tenantId } = await params;

  return ContentTrashPage({ context: await requireContentEditor(tenantId) });
}
