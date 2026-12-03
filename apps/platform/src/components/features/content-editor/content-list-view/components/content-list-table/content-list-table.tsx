import { ContentListRow } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row';
import { ContentListToolbar } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
import { RedirectListRow } from '@platform/components/features/content-editor/content-list-view/components/redirect-list-row/redirect-list-row';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Pagination } from '@platform/components/shared/pagination';
import { TextLink } from '@platform/components/shared/text-link';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_LIST_COLUMN,
  CONTENT_LIST_FILTER_STATUSES,
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_SECTION_FILTER_STATUSES,
} from '@platform/constants/content-list';
import type { TContentTrashLink } from '@platform/server/content-editor/load-content-trash';
import { contentListEmptyMessage } from '@platform/utils/content-list-empty-message/content-list-empty-message';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import {
  contentListHref,
  type TContentListQuery,
  type TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

export type TContentListTableProps = {
  target: TContentListTarget;
  query: TContentListQuery;
  list: TContentListPage;
  trash: TContentTrashLink;
};

export const ContentListTable = ({
  target,
  query,
  list,
  trash,
}: TContentListTableProps) => {
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const { rows, counts, total, sectionTotal, page, totalPages } = list;
  const { search } = query;
  const { section, listPath } = target;
  const hasKind = section === CONTENT_SECTION.REUSABLE_BLOCKS;
  const hasTopic = section === CONTENT_SECTION.POSTS;
  const isRedirects = section === CONTENT_SECTION.REDIRECTS;
  const kindColumn = { key: CONTENT_LIST_COLUMN.KIND, label: t('columnKind') };
  const sectionColumns = isRedirects
    ? [
        { key: CONTENT_LIST_COLUMN.FROM, label: t('columnFrom') },
        { key: CONTENT_LIST_COLUMN.TO, label: t('columnTo') },
        kindColumn,
        { key: CONTENT_LIST_COLUMN.ADDED, label: t('columnAdded') },
      ]
    : [
        { key: CONTENT_LIST_COLUMN.TITLE, label: t('columnTitle') },
        { key: CONTENT_LIST_COLUMN.STATUS, label: t('columnStatus') },
        ...(hasKind ? [kindColumn] : []),
        ...(hasTopic
          ? [{ key: CONTENT_LIST_COLUMN.TOPIC, label: t('columnTopic') }]
          : []),
        { key: CONTENT_LIST_COLUMN.LANGUAGES, label: t('columnLanguages') },
        { key: CONTENT_LIST_COLUMN.UPDATED, label: t('columnUpdated') },
      ];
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
        search,
        sectionTotal,
      })}
      isStacked={true}
      columns={[
        ...sectionColumns,
        {
          key: CONTENT_LIST_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
        },
      ]}
      renderRow={(row) =>
        isRedirects ? (
          <RedirectListRow key={row.id} row={row} target={target} />
        ) : (
          <ContentListRow key={row.id} row={row} target={target} />
        )
      }
    >
      <DataTableShell.Toolbar>
        <ContentListToolbar
          query={query}
          counts={counts}
          statuses={
            CONTENT_LIST_SECTION_FILTER_STATUSES[section] ??
            CONTENT_LIST_FILTER_STATUSES
          }
          listPath={listPath}
        />
      </DataTableShell.Toolbar>
      <DataTableShell.Footer>
        <TextLink href={trash.href}>
          {t('trashLink', { count: trash.count })}
        </TextLink>
        {totalPages > 1 && (
          <>
            <span>{t('showing', range)}</span>
            <Pagination
              page={page}
              totalPages={totalPages}
              pageHref={(target) =>
                contentListHref(listPath, { ...query, page: target })
              }
            />
          </>
        )}
      </DataTableShell.Footer>
    </DataTableShell>
  );
};
