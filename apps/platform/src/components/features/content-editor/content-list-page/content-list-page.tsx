import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { loadPersonLink } from '@platform/server/content/load-person-link';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { contentLanguageTag } from '@platform/utils/content-language-param/content-language-param';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import type { TSearchParam } from '@shinefold/config/types';

export type TContentListPageProps = {
  context: TTenantMembershipContext;
  target: TContentListTarget;
  query: TContentListQuery;
  trashPath: string;
  language: TSearchParam;
};

export const ContentListPage = async ({
  context,
  target,
  query,
  trashPath,
  language,
}: TContentListPageProps) => {
  const { tenant } = context;
  const languageState = resolveContentLanguageState(context, language);
  const [list, trashCount, authorPrompt, personLink] = await Promise.all([
    loadContentList(tenant, target, query, languageState.current),
    loadContentTrashCount(tenant.id),
    loadAuthorPrompt(context, target),
    loadPersonLink(context, target),
  ]);

  return (
    <ContentLanguageProvider value={languageState}>
      <ContentListView
        target={target}
        query={{
          ...query,
          status: list.status,
          page: list.page,
          language: contentLanguageTag(languageState),
        }}
        list={list}
        trash={{ count: trashCount, href: trashPath }}
        authorPrompt={authorPrompt}
        personLink={personLink}
      />
    </ContentLanguageProvider>
  );
};
