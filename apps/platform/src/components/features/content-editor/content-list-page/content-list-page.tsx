import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';

export type TContentListPageProps = {
  context: TTenantMembershipContext;
  target: TContentListTarget;
  query: TContentListQuery;
};

export const ContentListPage = async ({
  context,
  target,
  query,
}: TContentListPageProps) => {
  const [list, authorPrompt] = await Promise.all([
    loadContentList(context.tenant, target, query),
    loadAuthorPrompt(context, target),
  ]);

  return (
    <ContentListView
      target={target}
      query={{ ...query, page: list.page }}
      list={list}
      authorPrompt={authorPrompt}
    />
  );
};
