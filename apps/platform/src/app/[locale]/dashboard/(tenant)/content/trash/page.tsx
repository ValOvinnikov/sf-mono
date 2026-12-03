import { ContentTrashPage } from '@platform/components/features/content-editor/content-trash-page';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTrash');
}

export default async function DashboardContentTrashPage() {
  return ContentTrashPage({ context: await requireDashboardContentEditor() });
}
