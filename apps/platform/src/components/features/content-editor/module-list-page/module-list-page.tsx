import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { NewModuleAction } from '@platform/components/features/content-editor/content-list-view/components/new-module-action/new-module-action';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { loadModuleList } from '@platform/server/content-editor/load-module-list';
import { contentLanguageTag } from '@platform/utils/content-language-param/content-language-param';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import type { TSearchParam } from '@shinefold/config/types';

type TModuleListPageProps = {
  context: TTenantMembershipContext;
  listPath: string;
  trashPath: string;
  query: TModuleListQuery;
  language: TSearchParam;
};

export const ModuleListPage = async ({
  context,
  listPath,
  trashPath,
  query,
  language,
}: TModuleListPageProps) => {
  const {
    tenant,
    viewer: { canManage },
  } = context;
  const languageState = resolveContentLanguageState(context, language);
  const modelContext = await buildContentModelContext(tenant);
  const [list, trashCount] = await Promise.all([
    loadModuleList(tenant, {
      listPath,
      query,
      shownLanguage: languageState.current,
      modelContext,
    }),
    loadContentTrashCount(tenant.id),
  ]);

  return (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider value={{ canManage }}>
        <ContentListView
          target={{
            tenantId: tenant.id,
            section: CONTENT_SECTION.MODULES,
            listPath,
          }}
          query={{ ...query, language: contentLanguageTag(languageState) }}
          list={list}
          trash={{ count: trashCount, href: trashPath }}
          actions={
            <NewModuleAction
              tenantId={tenant.id}
              listPath={listPath}
              modelContext={modelContext}
            />
          }
        />
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );
};
