import { ModuleListPage } from '@platform/components/features/content-editor/module-list-page';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import {
  parseModuleListQuery,
  type TModuleListSearchParams,
} from '@platform/utils/module-list-query/module-list-query';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TModuleListSearchParams & TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentModules');
}

export default async function TenantContentModulesPage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, search] = await Promise.all([params, searchParams]);
  const context = await requireContentEditor(tenantId);

  return ModuleListPage({
    context,
    listPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.MODULES),
    trashPath: adminRoutes.tenantContent(tenantId, CONTENT_SECTION.TRASH),
    query: parseModuleListQuery(search),
    language: search.language,
  });
}
