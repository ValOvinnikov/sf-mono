import { TemplateListPage } from '@platform/components/features/content-editor/template-list-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  parseTemplateListQuery,
  type TTemplateListSearchParams,
} from '@platform/utils/template-list-query/template-list-query';
import type { Metadata } from 'next';

type TProps = {
  searchParams: Promise<
    TTemplateListSearchParams & TContentLanguageSearchParams
  >;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentTemplates');
}

export default async function DashboardContentTemplatesPage({
  searchParams,
}: TProps) {
  const [context, search] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return TemplateListPage({
    context,
    listPath: adminRoutes.dashboardContent(CONTENT_SECTION.TEMPLATES),
    trashPath: adminRoutes.dashboardContent(CONTENT_SECTION.TRASH),
    query: parseTemplateListQuery(search),
    language: search.language,
  });
}
