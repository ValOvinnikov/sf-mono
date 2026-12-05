import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { loadTemplateList } from '@platform/server/content-editor/load-template-list';
import { contentLanguageTag } from '@platform/utils/content-language-param/content-language-param';
import type { TTemplateListQuery } from '@platform/utils/template-list-query/template-list-query';
import type { TSearchParam } from '@shinefold/config/types';

import { NewTemplateAction } from './components/new-template-action/new-template-action';

type TTemplateListPageProps = {
  context: TTenantMembershipContext;
  listPath: string;
  trashPath: string;
  query: TTemplateListQuery;
  language: TSearchParam;
};

export const TemplateListPage = async ({
  context,
  listPath,
  trashPath,
  query,
  language,
}: TTemplateListPageProps) => {
  const {
    tenant,
    viewer: { canManage },
  } = context;
  const languageState = resolveContentLanguageState(context, language);
  const [list, trashCount] = await Promise.all([
    loadTemplateList(tenant, { listPath, query }),
    loadContentTrashCount(tenant.id),
  ]);

  return (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider value={{ canManage }}>
        <ContentListView
          target={{
            tenantId: tenant.id,
            section: CONTENT_SECTION.TEMPLATES,
            listPath,
          }}
          query={{ ...query, language: contentLanguageTag(languageState) }}
          list={list}
          trash={{ count: trashCount, href: trashPath }}
          actions={
            <NewTemplateAction
              tenantId={tenant.id}
              listPath={listPath}
              copySources={list.copySources}
            />
          }
        />
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );
};
