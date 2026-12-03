import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { loadPersonLink } from '@platform/server/content/load-person-link';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';

export type TContentListPageProps = {
  context: TTenantMembershipContext;
  target: TContentListTarget;
  query: TContentListQuery;
  trashPath: string;
};

export const ContentListPage = async ({
  context,
  target,
  query,
  trashPath,
}: TContentListPageProps) => {
  const { tenant } = context;
  const [list, trashCount, authorPrompt, personLink] = await Promise.all([
    loadContentList(tenant, target, query),
    loadContentTrashCount(tenant.id),
    loadAuthorPrompt(context, target),
    loadPersonLink(context, target),
  ]);

  return (
    <ContentListView
      target={target}
      query={{ ...query, page: list.page }}
      list={list}
      trash={{ count: trashCount, href: trashPath }}
      authorPrompt={authorPrompt}
      personLink={personLink}
    />
  );
};
