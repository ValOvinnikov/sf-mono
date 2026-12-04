import { PageTreeView } from '@platform/components/features/content-editor/page-tree-view';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadPageTree } from '@platform/server/content-editor/load-page-tree';
import type { TSearchParam } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';

export type TPageTreePageProps = {
  context: TTenantMembershipContext;
  listPath: string;
  language: TSearchParam;
};

export const PageTreePage = async ({
  context,
  listPath,
  language,
}: TPageTreePageProps) => {
  const { tenant } = context;
  const languageState = resolveContentLanguageState(context, language);
  const tree = await loadPageTree(tenant, listPath, languageState.current);

  return (
    <ContentLanguageProvider value={languageState}>
      <PageTreeView
        target={{
          tenantId: tenant.id,
          listPath,
          isArchived: tenant.isArchived,
          hasLanguages: hasArrayGotMultipleItems(languageState.offered),
        }}
        tree={tree}
      />
    </ContentLanguageProvider>
  );
};
