import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  DATA_TABLE_COLUMN,
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { INVOICES_COLUMN } from '@platform/constants/invoices';
import type { TBillingInvoice } from '@platform/server/billing/fetch-stripe-billing';
import { formatDate } from '@platform/utils/format-date/format-date';
import { invoiceStatusTone } from '@platform/utils/invoice-status-tone/invoice-status-tone';
import { formatStripeAmount, SIZE } from '@shinefold/config';
import { useLocale, useTranslations } from 'next-intl';

import { invoicesTableVariants } from './invoices-table-variants';

export type TInvoicesTableProps = {
  invoices: TBillingInvoice[];
};

export const InvoicesTable = ({ invoices }: TInvoicesTableProps) => {
  const t = useTranslations('billingPage');
  const locale = useLocale();
  const { visuallyHidden } = invoicesTableVariants();

  return (
    <DataTableShell
      items={invoices}
      ariaLabel={t('invoicesTitle')}
      emptyMessage={t('invoicesEmpty')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: INVOICES_COLUMN.DATE,
          label: t('columnDate'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: INVOICES_COLUMN.AMOUNT,
          label: t('columnAmount'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: INVOICES_COLUMN.STATUS,
          label: t('columnStatus'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: DATA_TABLE_COLUMN.ACTIONS,
          label: t('columnInvoice'),
          isLabelHidden: true,
          phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
        },
      ]}
      renderRow={({ id, issuedAt, amount, status, url }) => {
        const date = formatDate(issuedAt, locale);
        const formattedAmount = formatStripeAmount(amount, locale);

        return (
          <DataTableShell.Row key={id}>
            <DataTableShell.Cell column={INVOICES_COLUMN.DATE}>
              <time dateTime={issuedAt.toISOString()}>{date}</time>
            </DataTableShell.Cell>
            <DataTableShell.Cell column={INVOICES_COLUMN.AMOUNT}>
              {formattedAmount}
            </DataTableShell.Cell>
            <DataTableShell.Cell column={INVOICES_COLUMN.STATUS}>
              <StatusBadge tone={invoiceStatusTone(status)}>
                {t(`invoiceStatus.${status}`)}
              </StatusBadge>
            </DataTableShell.Cell>
            <DataTableShell.Cell column={DATA_TABLE_COLUMN.ACTIONS}>
              {url && (
                <ExternalLinkButton
                  href={url}
                  variant={BUTTON_VARIANT.SECONDARY}
                  size={SIZE.SM}
                >
                  {t.rich('viewInvoice', {
                    date,
                    amount: formattedAmount,
                    context: (chunks) => (
                      <span className={visuallyHidden()}>{chunks}</span>
                    ),
                  })}
                </ExternalLinkButton>
              )}
            </DataTableShell.Cell>
          </DataTableShell.Row>
        );
      }}
    />
  );
};
