import { TrashRowActions } from '@platform/components/features/content-editor/content-trash-view/components/trash-row-actions/trash-row-actions';
import { TrashRowDetail } from '@platform/components/features/content-editor/content-trash-view/components/trash-row-detail/trash-row-detail';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import {
  CONTENT_TRASH_COLUMN,
  CONTENT_TRASH_WARNING_DAYS,
} from '@platform/constants/content-trash';
import type { TContentTrashRow } from '@platform/server/content-editor/load-content-trash';
import { useFormatter, useNow, useTranslations } from 'next-intl';

import { contentTrashRowVariants } from './content-trash-row-variants';

export type TContentTrashRowProps = {
  tenantId: string;
  row: TContentTrashRow;
  canManage: boolean;
  isArchived: boolean;
};

export const ContentTrashRow = ({
  tenantId,
  row,
  canManage,
  isArchived,
}: TContentTrashRowProps) => {
  const t = useTranslations('contentTrash');
  const format = useFormatter();
  const now = useNow();
  const { id, itemKind, title, kind, deletedAt, deletedByName, daysLeft } = row;
  const time = format.relativeTime(deletedAt, now);
  const {
    deleter,
    phoneDeleter,
    deletedAt: deletedAtSlot,
    keptFor,
  } = contentTrashRowVariants({
    isEndingSoon: daysLeft <= CONTENT_TRASH_WARNING_DAYS,
  });
  const phoneDeleted = deletedByName
    ? t.rich('phoneDeletedBy', {
        name: deletedByName,
        time,
        deleter: (chunks) => <span className={phoneDeleter()}>{chunks}</span>,
      })
    : t('phoneDeleted', { time });

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.ITEM}>
        {title}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.KIND}>
        {kind}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.DELETED}>
        <time dateTime={deletedAt.toISOString()}>
          <TrashRowDetail phoneText={phoneDeleted}>
            {deletedByName && (
              <span className={deleter()}>
                {t('deletedBy', { name: deletedByName })}
              </span>
            )}
            <span className={deletedAtSlot()}>{time}</span>
          </TrashRowDetail>
        </time>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.KEPT_FOR}>
        <span className={keptFor()}>
          <TrashRowDetail phoneText={t('phoneKeptFor', { days: daysLeft })}>
            {t('keptFor', { days: daysLeft })}
          </TrashRowDetail>
        </span>
      </DataTableShell.Cell>
      {!isArchived && (
        <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.ACTIONS}>
          <TrashRowActions
            tenantId={tenantId}
            itemKind={itemKind}
            itemId={id}
            title={title}
            canManage={canManage}
          />
        </DataTableShell.Cell>
      )}
    </DataTableShell.Row>
  );
};
