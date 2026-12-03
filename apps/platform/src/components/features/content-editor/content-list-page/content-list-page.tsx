import { ContentLanguageScope } from '@platform/components/features/content-editor/content-language-scope';
import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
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
  const [list, trashCount, authorPrompt] = await Promise.all([
    loadContentList(tenant, target, query),
    loadContentTrashCount(tenant.id),
    loadAuthorPrompt(context, target),
  ]);

  return (
    <ContentLanguageScope context={context} language={language}>
      <ContentListView
        target={target}
        query={{ ...query, page: list.page }}
        list={list}
        trash={{ count: trashCount, href: trashPath }}
        authorPrompt={authorPrompt}
      />
    </ContentLanguageScope>
  );
};
