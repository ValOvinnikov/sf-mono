import { SingletonEditorPage } from '@platform/components/features/content-editor/content-editor-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentSiteDetails');
}

type TProps = {
  searchParams: Promise<TContentLanguageSearchParams>;
};

export default async function DashboardSiteDetailsPage({
  searchParams,
}: TProps) {
  const [context, { language }] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return SingletonEditorPage({
    context,
    language,
    section: CONTENT_SECTION.SITE_DETAILS,
    tenantId: undefined,
  });
}
