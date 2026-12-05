import { TrashRowActions } from '@platform/components/features/content-editor/content-trash-view/components/trash-row-actions/trash-row-actions';
import { TrashRowDetail } from '@platform/components/features/content-editor/content-trash-view/components/trash-row-detail/trash-row-detail';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import {
  CONTENT_TRASH_COLUMN,
  CONTENT_TRASH_WARNING_DAYS,
} from '@platform/constants/content-trash';
import type { TContentTrashRow } from '@platform/server/content-editor/load-content-trash';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { isUndefined } from '@shinefold/utils/primitives';
import { useFormatter, useLocale, useNow, useTranslations } from 'next-intl';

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
  const locale = useLocale();
  const {
    id,
    itemKind,
    title,
    kind,
    sizeBytes,
    deletedAt,
    deletedByName,
    daysLeft,
  } = row;
  const size = isUndefined(sizeBytes)
    ? undefined
    : formatByteSize(sizeBytes, locale);
  const time = format.relativeTime(deletedAt, now);
  const { firstLine, phoneDeleter, secondLine, keptFor } =
    contentTrashRowVariants({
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
        {size ? (
          <TrashRowDetail phoneText={t('kindWithSize', { kind, size })}>
            <span className={firstLine()}>{kind}</span>
            <span className={secondLine()}>{size}</span>
          </TrashRowDetail>
        ) : (
          kind
        )}
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_TRASH_COLUMN.DELETED}>
        <time dateTime={deletedAt.toISOString()}>
          <TrashRowDetail phoneText={phoneDeleted}>
            {deletedByName && (
              <span className={firstLine()}>
                {t('deletedBy', { name: deletedByName })}
              </span>
            )}
            <span className={secondLine()}>{time}</span>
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
