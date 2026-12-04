import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { OwnerOnlyNotice } from '@platform/components/features/content-editor/owner-only-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import type { TOwnerOnlySection } from '@platform/constants/content-permissions';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import type { TPersonLink } from '@platform/server/content/load-person-link';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { useTranslations } from 'next-intl';

export type TContentListViewProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
  authorPrompt?: TAuthorPrompt;
  personLink?: TPersonLink;
  trash: TContentTrashLink;
  moreHref?: string;
  viewOnlySection?: TOwnerOnlySection;
};

export const ContentListView = ({
  target,
  query,
  list,
  authorPrompt,
  personLink,
  trash,
  moreHref,
  viewOnlySection,
}: TContentListViewProps) => {
  const t = useTranslations('navSections');

  return (
    <PageStack>
      {moreHref && <BackLink href={moreHref}>{t('contentMore')}</BackLink>}
      <ContentListHeader
        section={target.section}
        actions={
          <NewContentAction target={target} authorPrompt={authorPrompt} />
        }
      />
      {viewOnlySection && <OwnerOnlyNotice section={viewOnlySection} />}
      <ContentListTable
        target={target}
        query={query}
        list={list}
        trash={trash}
        personLink={personLink}
      />
    </PageStack>
  );
};
