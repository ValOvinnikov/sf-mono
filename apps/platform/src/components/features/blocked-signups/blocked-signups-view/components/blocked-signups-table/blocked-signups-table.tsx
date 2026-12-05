import { BlockSuspensionSource } from '@platform/components/features/blocked-signups/blocked-signups-view/components/blocked-signups-table/components/block-suspension-source/block-suspension-source';
import { RemoveBlockedIdentityControl } from '@platform/components/features/blocked-signups/blocked-signups-view/components/blocked-signups-table/components/remove-blocked-identity-control/remove-blocked-identity-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  DATA_TABLE_COLUMN,
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { BLOCKED_SIGNUPS_COLUMN } from '@platform/constants/signup-block';
import type { TBlockedSignupEntry } from '@platform/server/signup-block/load-blocked-signup-entries';
import { formatDate } from '@platform/utils/format-date/format-date';
import { useLocale, useTranslations } from 'next-intl';

import { blockedSignupsTableVariants } from './blocked-signups-table-variants';

export type TBlockedSignupsTableProps = {
  entries: TBlockedSignupEntry[];
};

export const BlockedSignupsTable = ({ entries }: TBlockedSignupsTableProps) => {
  const t = useTranslations('blockedSignupsTable');
  const tKind = useTranslations('blockedSignupKindLabel');
  const locale = useLocale();
  const { value, reason } = blockedSignupsTableVariants();

  return (
    <DataTableShell
      items={entries}
      emptyMessage={t('empty')}
      ariaLabel={t('regionLabel')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: BLOCKED_SIGNUPS_COLUMN.KIND,
          label: t('columnKind'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: BLOCKED_SIGNUPS_COLUMN.VALUE,
          label: t('columnValue'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: BLOCKED_SIGNUPS_COLUMN.REASON,
          label: t('columnReason'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: BLOCKED_SIGNUPS_COLUMN.ADDED_BY,
          label: t('columnAddedBy'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: BLOCKED_SIGNUPS_COLUMN.ADDED_AT,
          label: t('columnAdded'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: DATA_TABLE_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
          phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
        },
      ]}
      renderRow={(entry) => (
        <DataTableShell.Row key={entry.id}>
          <DataTableShell.Cell column={BLOCKED_SIGNUPS_COLUMN.KIND}>
            <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
              {tKind(entry.kind)}
            </StatusBadge>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={BLOCKED_SIGNUPS_COLUMN.VALUE}>
            <span className={value()}>{entry.displayValue}</span>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={BLOCKED_SIGNUPS_COLUMN.REASON}>
            <div className={reason()}>
              <span>{entry.reason}</span>
              {entry.suspension && (
                <BlockSuspensionSource suspension={entry.suspension} />
              )}
            </div>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={BLOCKED_SIGNUPS_COLUMN.ADDED_BY}>
            {entry.addedBy ?? t('addedByUnknown')}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={BLOCKED_SIGNUPS_COLUMN.ADDED_AT}>
            <time dateTime={entry.createdAt.toISOString()}>
              {formatDate(entry.createdAt, locale)}
            </time>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={DATA_TABLE_COLUMN.ACTIONS}>
            <RemoveBlockedIdentityControl entry={entry} />
          </DataTableShell.Cell>
        </DataTableShell.Row>
      )}
    />
  );
};
