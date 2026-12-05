import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentListTable } from '@platform/components/features/content-editor/content-list-view/components/content-list-table/content-list-table';
import { ModuleListTable } from '@platform/components/features/content-editor/content-list-view/components/module-list-table/module-list-table';
import { TemplateListTable } from '@platform/components/features/content-editor/content-list-view/components/template-list-table/template-list-table';
import { NewContentAction } from '@platform/components/features/content-editor/new-content-action';
import { OwnerOnlyNotice } from '@platform/components/features/content-editor/owner-only-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { PageStack } from '@platform/components/shared/page-stack';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { TEMPLATE_LIST_SEARCH_PARAM } from '@platform/constants/template-list';
import type { TPersonLink } from '@platform/server/content/load-person-link';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import type { TModuleListPage } from '@platform/utils/module-list-page/module-list-page';
import type { TModuleListQuery } from '@platform/utils/module-list-query/module-list-query';
import type { TTemplateListPage } from '@platform/utils/template-list-page/template-list-page';
import type { TTemplateListQuery } from '@platform/utils/template-list-query/template-list-query';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type TContentListing =
  | { query: TContentListQuery; list: TContentListPage }
  | { query: TModuleListQuery; list: TModuleListPage }
  | { query: TTemplateListQuery; list: TTemplateListPage };

export type TContentListViewProps = TContentListing & {
  target: TContentListTarget;
  personLink?: TPersonLink;
  trash: TContentTrashLink;
  moreHref?: string;
  actions?: ReactNode;
};

const isModuleListing = (
  listing: TContentListing,
): listing is Extract<TContentListing, { list: TModuleListPage }> =>
  'groups' in listing.list;

const isTemplateListing = (
  listing: TContentListing,
): listing is Extract<TContentListing, { list: TTemplateListPage }> =>
  TEMPLATE_LIST_SEARCH_PARAM.KIND in listing.query;

const ListingTable = ({
  target,
  trash,
  personLink,
  ...listing
}: TContentListing &
  Pick<TContentListViewProps, 'target' | 'trash' | 'personLink'>) => {
  if (isModuleListing(listing)) {
    return <ModuleListTable target={target} trash={trash} {...listing} />;
  }
  if (isTemplateListing(listing)) {
    return <TemplateListTable target={target} trash={trash} {...listing} />;
  }

  return (
    <ContentListTable
      target={target}
      trash={trash}
      personLink={personLink}
      {...listing}
    />
  );
};

export const ContentListView = ({
  target,
  personLink,
  trash,
  moreHref,
  actions,
  ...listing
}: TContentListViewProps) => {
  const t = useTranslations('navSections');
  const [sectionType] = CONTENT_SECTION_EDITORS[target.section].types;

  return (
    <PageStack>
      {moreHref && <BackLink href={moreHref}>{t('contentMore')}</BackLink>}
      <ContentListHeader
        section={target.section}
        actions={actions ?? <NewContentAction target={target} />}
      />
      <OwnerOnlyNotice type={sectionType} />
      <ListingTable
        target={target}
        trash={trash}
        personLink={personLink}
        {...listing}
      />
    </PageStack>
  );
};
