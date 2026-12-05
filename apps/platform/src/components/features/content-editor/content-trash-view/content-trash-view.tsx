import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentTrashRow } from '@platform/components/features/content-editor/content-trash-view/components/content-trash-row/content-trash-row';
import { EmptyTrashControl } from '@platform/components/features/content-editor/content-trash-view/components/empty-trash-control/empty-trash-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { PageStack } from '@platform/components/shared/page-stack';
import { Pagination } from '@platform/components/shared/pagination';
import { Text } from '@platform/components/shared/text';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_PAGE_SIZE } from '@platform/constants/content-list';
import {
  CONTENT_TRASH_COLUMN,
  CONTENT_TRASH_HEADING_ID,
} from '@platform/constants/content-trash';
import {
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import type { TContentTrashRow } from '@platform/server/content-editor/load-content-trash';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import {
  slicePage,
  toPageRange,
  type TPaging,
} from '@platform/utils/pagination/pagination';
import { hasLength } from '@shinefold/utils/primitives';
import { useLocale, useTranslations } from 'next-intl';
import { sumBy } from 'remeda';

const { TITLE, DETAIL, ACTION } = DATA_TABLE_PHONE_ROLE;

type TContentTrashAccess = {
  canManage: boolean;
  isArchived: boolean;
};

export type TContentTrashViewProps = {
  tenantId: string;
  rows: TContentTrashRow[];
  access: TContentTrashAccess;
  paging: TPaging;
};

export const ContentTrashView = ({
  tenantId,
  rows,
  access,
  paging: { page, pageHref },
}: TContentTrashViewProps) => {
  const t = useTranslations('contentTrash');
  const tList = useTranslations('contentList');
  const locale = useLocale();
  const trashedImageBytes = sumBy(rows, ({ sizeBytes }) => sizeBytes ?? 0);
  const { canManage, isArchived } = access;
  const canEmpty = canManage && !isArchived && hasLength(rows);
  const {
    rows: pageRows,
    page: shownPage,
    totalPages,
  } = slicePage(rows, page, CONTENT_LIST_PAGE_SIZE);
  const range = toPageRange({
    page: shownPage,
    pageSize: CONTENT_LIST_PAGE_SIZE,
    rowCount: pageRows.length,
    total: rows.length,
  });

  return (
    <PageStack>
      <ContentListHeader section={CONTENT_SECTION.TRASH} />
      {trashedImageBytes > 0 && (
        <Text variant="supporting">
          {t('imagesStorage', {
            size: formatByteSize(trashedImageBytes, locale),
          })}
        </Text>
      )}
      <DataTableShell
        items={pageRows}
        ariaLabel={t('title')}
        emptyMessage={t('empty')}
        stacking={DATA_TABLE_STACKING.ROWS}
        columns={[
          {
            key: CONTENT_TRASH_COLUMN.ITEM,
            label: t('columnItem'),
            phoneRole: TITLE,
          },
          {
            key: CONTENT_TRASH_COLUMN.KIND,
            label: t('columnKind'),
            phoneRole: DETAIL,
          },
          {
            key: CONTENT_TRASH_COLUMN.DELETED,
            label: t('columnDeleted'),
            phoneRole: DETAIL,
          },
          {
            key: CONTENT_TRASH_COLUMN.KEPT_FOR,
            label: t('columnKeptFor'),
            phoneRole: DETAIL,
          },
          ...(isArchived
            ? []
            : [
                {
                  key: CONTENT_TRASH_COLUMN.ACTIONS,
                  label: t('columnActions'),
                  isLabelHidden: true,
                  phoneRole: ACTION,
                },
              ]),
        ]}
        renderRow={(row) => (
          <ContentTrashRow
            key={`${row.itemKind}-${row.id}`}
            tenantId={tenantId}
            row={row}
            canManage={canManage}
            isArchived={isArchived}
          />
        )}
      >
        <DataTableShell.Title
          id={CONTENT_TRASH_HEADING_ID}
          count={hasLength(rows) && t('itemCount', { count: rows.length })}
          actions={
            canEmpty && (
              <EmptyTrashControl tenantId={tenantId} count={rows.length} />
            )
          }
        >
          {t('title')}
        </DataTableShell.Title>
        {totalPages > 1 && (
          <DataTableShell.Footer>
            <span>{tList('showing', range)}</span>
            <Pagination
              page={shownPage}
              totalPages={totalPages}
              hasStatus={false}
              pageHref={pageHref}
            />
          </DataTableShell.Footer>
        )}
        <DataTableShell.Note>
          {t('keptNote')}
          {!canManage && <> {t('ownerOnlyNote')}</>}
        </DataTableShell.Note>
      </DataTableShell>
    </PageStack>
  );
};
