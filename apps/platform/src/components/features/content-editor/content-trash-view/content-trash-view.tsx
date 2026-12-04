import { ContentListHeader } from '@platform/components/features/content-editor/content-list-header';
import { ContentTrashRow } from '@platform/components/features/content-editor/content-trash-view/components/content-trash-row/content-trash-row';
import { EmptyTrashControl } from '@platform/components/features/content-editor/content-trash-view/components/empty-trash-control/empty-trash-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { PageStack } from '@platform/components/shared/page-stack';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_TRASH_COLUMN,
  CONTENT_TRASH_HEADING_ID,
} from '@platform/constants/content-trash';
import type { TContentTrashRow } from '@platform/server/content-editor/load-content-trash';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

type TContentTrashAccess = {
  canManage: boolean;
  isArchived: boolean;
};

export type TContentTrashViewProps = {
  tenantId: string;
  rows: TContentTrashRow[];
  access: TContentTrashAccess;
};

export const ContentTrashView = ({
  tenantId,
  rows,
  access,
}: TContentTrashViewProps) => {
  const t = useTranslations('contentTrash');
  const { canManage, isArchived } = access;
  const canEmpty = canManage && !isArchived && hasLength(rows);

  return (
    <PageStack>
      <ContentListHeader section={CONTENT_SECTION.TRASH} />
      <DataTableShell
        items={rows}
        ariaLabel={t('title')}
        emptyMessage={t('empty')}
        isStacked={true}
        columns={[
          { key: CONTENT_TRASH_COLUMN.ITEM, label: t('columnItem') },
          { key: CONTENT_TRASH_COLUMN.KIND, label: t('columnKind') },
          { key: CONTENT_TRASH_COLUMN.DELETED, label: t('columnDeleted') },
          { key: CONTENT_TRASH_COLUMN.KEPT_FOR, label: t('columnKeptFor') },
          ...(isArchived
            ? []
            : [
                {
                  key: CONTENT_TRASH_COLUMN.ACTIONS,
                  label: t('columnActions'),
                  isLabelHidden: true,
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
        <DataTableShell.Note>
          {t('keptNote')}
          {!canManage && <> {t('ownerOnlyNote')}</>}
        </DataTableShell.Note>
      </DataTableShell>
    </PageStack>
  );
};
