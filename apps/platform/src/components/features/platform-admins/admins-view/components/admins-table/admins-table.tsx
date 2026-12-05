import { RemoveAdminControl } from '@platform/components/features/platform-admins/admins-view/components/admins-table/components/remove-admin-control/remove-admin-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Text } from '@platform/components/shared/text';
import {
  DATA_TABLE_COLUMN,
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import {
  ADMINS_COLUMN,
  ADMINS_HEADING_ID,
} from '@platform/constants/platform-admins';
import type { TPlatformAdminRow } from '@platform/server/platform-admins/load-platform-admins';
import { formatDate } from '@platform/utils/format-date/format-date';
import { useLocale, useTranslations } from 'next-intl';

export type TAdminsTableProps = {
  admins: TPlatformAdminRow[];
};

export const AdminsTable = ({ admins }: TAdminsTableProps) => {
  const t = useTranslations('adminsTable');
  const tRole = useTranslations('roleLabel');
  const locale = useLocale();

  return (
    <DataTableShell
      items={admins}
      emptyMessage={t('empty')}
      ariaLabel={t('title')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: ADMINS_COLUMN.NAME,
          label: t('columnName'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: ADMINS_COLUMN.EMAIL,
          label: t('columnEmail'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: ADMINS_COLUMN.ROLE,
          label: t('columnRole'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: ADMINS_COLUMN.GRANTED,
          label: t('columnGranted'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: DATA_TABLE_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
          phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
        },
      ]}
      renderRow={({ adminId, name, email, role, grantedAt, isYou }) => (
        <DataTableShell.Row key={adminId}>
          <DataTableShell.Cell column={ADMINS_COLUMN.NAME}>
            {name ?? t('noName')}
            {isYou && (
              <>
                {' '}
                <Text as="span" variant="meta">
                  {t('you')}
                </Text>
              </>
            )}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMINS_COLUMN.EMAIL}>
            {email ?? t('noEmail')}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMINS_COLUMN.ROLE}>
            {tRole(role)}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMINS_COLUMN.GRANTED}>
            <time dateTime={grantedAt.toISOString()}>
              {formatDate(grantedAt, locale)}
            </time>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={DATA_TABLE_COLUMN.ACTIONS}>
            {!isYou && (
              <RemoveAdminControl
                adminId={adminId}
                displayName={name ?? email ?? t('noName')}
              />
            )}
          </DataTableShell.Cell>
        </DataTableShell.Row>
      )}
    >
      <DataTableShell.Title
        id={ADMINS_HEADING_ID}
        count={t('count', { count: admins.length })}
      >
        {t('title')}
      </DataTableShell.Title>
    </DataTableShell>
  );
};
