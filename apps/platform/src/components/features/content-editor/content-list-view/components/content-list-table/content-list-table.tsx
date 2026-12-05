import { ContentListFooterEnd } from '@platform/components/features/content-editor/content-list-view/components/content-list-footer-end/content-list-footer-end';
import { ContentListRow } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row';
import { ContentListToolbar } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
import { RedirectListRow } from '@platform/components/features/content-editor/content-list-view/components/redirect-list-row/redirect-list-row';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Pagination } from '@platform/components/shared/pagination';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_LIST_FILTER_STATUSES,
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_SECTION_FILTER_STATUSES,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { DATA_TABLE_STACKING } from '@platform/constants/data-table';
import type { TPersonLink } from '@platform/server/content/load-person-link';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { contentListEmptyMessage } from '@platform/utils/content-list-empty-message/content-list-empty-message';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import {
  contentListHref,
  contentStatusFilter,
  type TContentListQuery,
  type TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useContentListColumns } from './use-content-list-columns';

export type TContentListTableProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
  trash: TContentTrashLink;
  personLink?: TPersonLink;
};

export const ContentListTable = ({
  target,
  query,
  list,
  trash,
  personLink,
}: TContentListTableProps) => {
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const tLanguage = useTranslations('languageNames');
  const {
    rows,
    counts,
    total,
    sectionTotal,
    page,
    totalPages,
    translationLanguage,
    isMultilingual,
  } = list;
  const { status, ...location } = query;
  const { search } = location;
  const { section, listPath } = target;
  const isRedirects = section === CONTENT_SECTION.REDIRECTS;
  const columns = useContentListColumns(section, isMultilingual);
  const sectionStatuses =
    CONTENT_LIST_SECTION_FILTER_STATUSES[section] ??
    CONTENT_LIST_FILTER_STATUSES;
  const statuses = translationLanguage
    ? [...sectionStatuses, CONTENT_LIST_STATUS.UNTRANSLATED]
    : sectionStatuses;
  const range = toPageRange({
    page,
    pageSize: CONTENT_LIST_PAGE_SIZE,
    rowCount: rows.length,
    total,
  });

  return (
    <DataTableShell
      items={rows}
      ariaLabel={contentSectionName(tEditor, section)}
      emptyMessage={contentListEmptyMessage(tEditor, {
        section,
        status,
        search,
        sectionTotal,
        translationLanguageName:
          translationLanguage && tLanguage(translationLanguage),
      })}
      stacking={DATA_TABLE_STACKING.LINKED_ROWS}
      columns={columns}
      renderRow={(row) =>
        isRedirects ? (
          <RedirectListRow key={row.id} row={row} target={target} />
        ) : (
          <ContentListRow
            key={row.id}
            row={row}
            target={target}
            hasLanguages={isMultilingual}
            personLink={personLink}
          />
        )
      }
    >
      <DataTableShell.Toolbar>
        <ContentListToolbar
          location={location}
          filter={{
            ...contentStatusFilter,
            label: t('columnStatus'),
            value: status,
            options: statuses.map((value) => ({
              value,
              label: t(`status.${value}`, { count: counts[value] }),
            })),
          }}
          listPath={listPath}
          searchPlaceholder={isRedirects ? undefined : t('searchPlaceholder')}
        />
      </DataTableShell.Toolbar>
      <DataTableShell.Footer>
        {hasLength(rows) && <span>{t('showing', range)}</span>}
        <ContentListFooterEnd trash={trash}>
          <Pagination
            page={page}
            totalPages={totalPages}
            hasStatus={false}
            pageHref={(target) =>
              contentListHref(listPath, { ...query, page: target })
            }
          />
        </ContentListFooterEnd>
      </DataTableShell.Footer>
    </DataTableShell>
  );
};
