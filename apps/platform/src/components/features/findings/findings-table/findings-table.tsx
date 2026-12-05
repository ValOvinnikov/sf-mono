import { ContrastFindingDetails } from '@platform/components/features/findings/contrast-finding-details';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { LinkButton } from '@platform/components/shared/link-button';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { FINDINGS_COLUMN } from '@platform/constants/findings';
import { formatDate } from '@platform/utils/format-date/format-date';
import { adminRoutes } from '@platform/utils/routes/routes';
import { findingSeverityTone } from '@platform/utils/status-tone/status-tone';
import { SIZE } from '@shinefold/config';
import type { TOpenFinding } from '@shinefold/db/queries/findings';
import { useLocale, useTranslations } from 'next-intl';

import { findingsTableVariants } from './findings-table-variants';

export type TFindingsTableProps = {
  findings: TOpenFinding[];
};

export const FindingsTable = ({ findings }: TFindingsTableProps) => {
  const t = useTranslations('findingsTable');
  const tView = useTranslations('findingsView');
  const locale = useLocale();
  const tSeverity = useTranslations('findingSeverityLabel');
  const tSource = useTranslations('findingSourceLabel');
  const tKind = useTranslations('findingKindLabel');
  const { noTenant } = findingsTableVariants();

  return (
    <DataTableShell
      items={findings}
      emptyMessage={t('empty')}
      ariaLabel={tView('title')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: FINDINGS_COLUMN.TENANT,
          label: t('columnTenant'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: FINDINGS_COLUMN.SOURCE,
          label: t('columnSource'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: FINDINGS_COLUMN.KIND,
          label: t('columnKind'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: FINDINGS_COLUMN.SEVERITY,
          label: t('columnSeverity'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: FINDINGS_COLUMN.LAST_SEEN,
          label: t('columnLastSeen'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        { key: FINDINGS_COLUMN.DETAILS, label: t('columnDetails') },
      ]}
      renderRow={(finding) => (
        <DataTableShell.Row key={finding.id}>
          <DataTableShell.Cell column={FINDINGS_COLUMN.TENANT}>
            {finding.tenantId ? (
              <LinkButton
                href={adminRoutes.tenantOverview(finding.tenantId)}
                buttonStyle={{
                  variant: BUTTON_VARIANT.SECONDARY,
                  size: SIZE.SM,
                }}
              >
                {finding.tenantName ?? finding.tenantId}
              </LinkButton>
            ) : (
              <span className={noTenant()}>{t('noTenant')}</span>
            )}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={FINDINGS_COLUMN.SOURCE}>
            {tSource(finding.source)}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={FINDINGS_COLUMN.KIND}>
            {tKind(finding.kind)}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={FINDINGS_COLUMN.SEVERITY}>
            <StatusBadge tone={findingSeverityTone(finding.severity)}>
              {tSeverity(finding.severity)}
            </StatusBadge>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={FINDINGS_COLUMN.LAST_SEEN}>
            <time dateTime={finding.lastSeenAt.toISOString()}>
              {formatDate(finding.lastSeenAt, locale)}
            </time>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={FINDINGS_COLUMN.DETAILS}>
            {finding.contrastResult && (
              <ContrastFindingDetails result={finding.contrastResult} />
            )}
          </DataTableShell.Cell>
        </DataTableShell.Row>
      )}
    />
  );
};
