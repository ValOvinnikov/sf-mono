import { PageTreeView } from '@platform/components/features/content-editor/page-tree-view';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { loadPageTree } from '@platform/server/content-editor/load-page-tree';
import type { TSearchParam } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';

export type TPageTreePageProps = {
  context: TTenantMembershipContext;
  listPath: string;
  trashPath: string;
  language: TSearchParam;
};

export const PageTreePage = async ({
  context,
  listPath,
  trashPath,
  language,
}: TPageTreePageProps) => {
  const {
    tenant,
    viewer: { canManage },
  } = context;
  const languageState = resolveContentLanguageState(context, language);
  const [tree, trashCount] = await Promise.all([
    loadPageTree(tenant, listPath, languageState.current),
    loadContentTrashCount(tenant.id),
  ]);

  return (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider
        value={{ canManage, isArchived: tenant.isArchived }}
      >
        <PageTreeView
          target={{
            tenantId: tenant.id,
            listPath,
            isArchived: tenant.isArchived,
            hasLanguages: hasArrayGotMultipleItems(languageState.offered),
          }}
          tree={tree}
          trash={{ count: trashCount, href: trashPath }}
        />
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );
};
