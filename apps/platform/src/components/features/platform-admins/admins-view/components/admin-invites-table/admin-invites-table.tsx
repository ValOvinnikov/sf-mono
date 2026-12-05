import { CancelAdminInviteControl } from '@platform/components/features/platform-admins/admins-view/components/admin-invites-table/components/cancel-admin-invite-control/cancel-admin-invite-control';
import { ResendAdminInviteControl } from '@platform/components/features/platform-admins/admins-view/components/admin-invites-table/components/resend-admin-invite-control/resend-admin-invite-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  DATA_TABLE_COLUMN,
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import {
  ADMIN_INVITES_COLUMN,
  ADMIN_INVITES_HEADING_ID,
} from '@platform/constants/platform-admins';
import type { TAdminInviteRow } from '@platform/server/platform-admins/load-platform-admins';
import { formatDate } from '@platform/utils/format-date/format-date';
import { useLocale, useTranslations } from 'next-intl';

import { adminInvitesTableVariants } from './admin-invites-table-variants';

export type TAdminInvitesTableProps = {
  invites: TAdminInviteRow[];
};

export const AdminInvitesTable = ({ invites }: TAdminInvitesTableProps) => {
  const t = useTranslations('adminInvitesTable');
  const tRole = useTranslations('roleLabel');
  const locale = useLocale();
  const { actions } = adminInvitesTableVariants();

  return (
    <DataTableShell
      items={invites}
      emptyMessage={t('empty')}
      ariaLabel={t('title')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: ADMIN_INVITES_COLUMN.EMAIL,
          label: t('columnEmail'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: ADMIN_INVITES_COLUMN.ROLE,
          label: t('columnRole'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: ADMIN_INVITES_COLUMN.INVITED,
          label: t('columnInvited'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: ADMIN_INVITES_COLUMN.STATUS,
          label: t('columnStatus'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: DATA_TABLE_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
          phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
        },
      ]}
      renderRow={({ inviteId, email, role, invitedAt, isExpired }) => (
        <DataTableShell.Row key={inviteId}>
          <DataTableShell.Cell column={ADMIN_INVITES_COLUMN.EMAIL}>
            {email}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMIN_INVITES_COLUMN.ROLE}>
            {tRole(role)}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMIN_INVITES_COLUMN.INVITED}>
            <time dateTime={invitedAt.toISOString()}>
              {formatDate(invitedAt, locale)}
            </time>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={ADMIN_INVITES_COLUMN.STATUS}>
            <StatusBadge
              tone={isExpired ? BADGE_TONE.WARN : BADGE_TONE.NEUTRAL}
            >
              {t(isExpired ? 'statusExpired' : 'statusPending')}
            </StatusBadge>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={DATA_TABLE_COLUMN.ACTIONS}>
            <div className={actions()}>
              <ResendAdminInviteControl inviteId={inviteId} email={email} />
              <CancelAdminInviteControl inviteId={inviteId} email={email} />
            </div>
          </DataTableShell.Cell>
        </DataTableShell.Row>
      )}
    >
      <DataTableShell.Title
        id={ADMIN_INVITES_HEADING_ID}
        count={t('count', { count: invites.length })}

        // eslint-disable-next-line shinefold-touched/prefer-shared-constant -- a message key, not POST_FIELD
        supportingText={t('supportingText')}
      >
        {t('title')}
      </DataTableShell.Title>
    </DataTableShell>
  );
};
