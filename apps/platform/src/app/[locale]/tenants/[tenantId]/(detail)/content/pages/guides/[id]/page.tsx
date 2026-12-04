import { GuideBuilderPage } from '@platform/components/features/content-editor/guide-builder-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TGuideSearchParams } from '@platform/constants/guide';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string; id: string }>;
  searchParams: Promise<TGuideSearchParams & TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentGuide');
}

export default async function TenantContentGuidePage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId, id }, search] = await Promise.all([params, searchParams]);
  const context = await requireContentEditor(tenantId);

  return GuideBuilderPage({
    context,
    guideId: id,
    pagesPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.PAGES),
    search,
  });
}
