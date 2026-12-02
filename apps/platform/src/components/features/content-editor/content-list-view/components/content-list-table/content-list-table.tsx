import { ContentListRow } from '@platform/components/features/content-editor/content-list-view/components/content-list-row/content-list-row';
import { ContentListToolbar } from '@platform/components/features/content-editor/content-list-view/components/content-list-toolbar/content-list-toolbar';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Pagination } from '@platform/components/shared/pagination';
import {
  CONTENT_SECTION,
  type TEditableContentSection,
} from '@platform/constants/content-editor';
import {
  CONTENT_LIST_COLUMN,
  CONTENT_LIST_PAGE_SIZE,
} from '@platform/constants/content-list';
import type { TContentListPage } from '@platform/utils/content-list-page/content-list-page';
import {
  contentListHref,
  type TContentListQuery,
} from '@platform/utils/content-list-query/content-list-query';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

export type TContentListTableProps = {
  tenantId: string;
  section: TEditableContentSection;
  listPath: string;
  query: TContentListQuery;
  list: TContentListPage;
};

export const ContentListTable = ({
  tenantId,
  section,
  listPath,
  query,
  list,
}: TContentListTableProps) => {
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const { rows, counts, total, page, totalPages } = list;
  const { search } = query;
  const hasKind = section === CONTENT_SECTION.REUSABLE_BLOCKS;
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
      emptyMessage={
        search
          ? tEditor(`sections.${section}.noMatches`, { search })
          : tEditor(`sections.${section}.empty`)
      }
      isStacked={true}
      columns={[
        { key: CONTENT_LIST_COLUMN.TITLE, label: t('columnTitle') },
        { key: CONTENT_LIST_COLUMN.STATUS, label: t('columnStatus') },
        ...(hasKind
          ? [{ key: CONTENT_LIST_COLUMN.KIND, label: t('columnKind') }]
          : []),
        { key: CONTENT_LIST_COLUMN.LANGUAGES, label: t('columnLanguages') },
        { key: CONTENT_LIST_COLUMN.UPDATED, label: t('columnUpdated') },
        {
          key: CONTENT_LIST_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
        },
      ]}
      renderRow={(row) => (
        <ContentListRow
          key={row.id}
          row={row}
          tenantId={tenantId}
          section={section}
          listPath={listPath}
          hasKind={hasKind}
        />
      )}
    >
      <DataTableShell.Toolbar>
        <ContentListToolbar query={query} counts={counts} listPath={listPath} />
      </DataTableShell.Toolbar>
      {totalPages > 1 && (
        <DataTableShell.Footer>
          <span>{t('showing', range)}</span>
          <Pagination
            page={page}
            totalPages={totalPages}
            pageHref={(target) =>
              contentListHref(listPath, { ...query, page: target })
            }
          />
        </DataTableShell.Footer>
      )}
    </DataTableShell>
  );
};
