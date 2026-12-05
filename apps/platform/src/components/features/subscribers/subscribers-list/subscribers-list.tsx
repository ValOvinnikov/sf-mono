import { RemoveSubscriberControl } from '@platform/components/features/subscribers/remove-subscriber-control';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { Pagination } from '@platform/components/shared/pagination';
import {
  DATA_TABLE_COLUMN,
  DATA_TABLE_PHONE_ROLE,
  DATA_TABLE_STACKING,
} from '@platform/constants/data-table';
import { SUBSCRIBERS_COLUMN } from '@platform/constants/subscribers';
import type { TSubscribersPageData } from '@platform/server/subscribers/load-subscribers-page';
import { DAY_MONTH_YEAR_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { toSubscribersRange } from '@platform/utils/subscribers-range/subscribers-range';
import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import { subscribersListVariants } from './subscribers-list-variants';

export type TSubscribersListProps = {
  tenantId: string;
  data: Pick<TSubscribersPageData, 'list' | 'page' | 'pageHref' | 'totalPages'>;
};

export const SubscribersList = ({ tenantId, data }: TSubscribersListProps) => {
  const t = useTranslations('subscribersPage.list');
  const format = useFormatter();
  const titleId = useId();
  const { list, page, pageHref, totalPages } = data;
  const { email, unavailable, date, dateLabel } = subscribersListVariants();

  return (
    <DataTableShell
      items={list.rows}
      ariaLabel={t('title')}
      emptyMessage={t('title')}
      stacking={DATA_TABLE_STACKING.ROWS}
      columns={[
        {
          key: SUBSCRIBERS_COLUMN.EMAIL,
          label: t('columnEmail'),
          phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
        },
        {
          key: SUBSCRIBERS_COLUMN.CONFIRMED,
          label: t('columnConfirmed'),
          phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
        },
        {
          key: DATA_TABLE_COLUMN.ACTIONS,
          label: t('columnActions'),
          isLabelHidden: true,
          phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
        },
      ]}
      renderRow={(subscriber) => (
        <DataTableShell.Row key={subscriber.id}>
          <DataTableShell.Cell column={SUBSCRIBERS_COLUMN.EMAIL}>
            {subscriber.email ? (
              <span className={email()}>{subscriber.email}</span>
            ) : (
              <span className={unavailable()}>{t('emailUnavailable')}</span>
            )}
          </DataTableShell.Cell>
          <DataTableShell.Cell column={SUBSCRIBERS_COLUMN.CONFIRMED}>
            <time
              className={date()}
              dateTime={subscriber.confirmedAt.toISOString()}
            >
              {t.rich('confirmedOn', {
                date: format.dateTime(
                  subscriber.confirmedAt,
                  DAY_MONTH_YEAR_SHORT_UTC,
                ),
                label: (chunks) => (
                  <span className={dateLabel()} aria-hidden={true}>
                    {chunks}
                  </span>
                ),
              })}
            </time>
          </DataTableShell.Cell>
          <DataTableShell.Cell column={DATA_TABLE_COLUMN.ACTIONS}>
            <RemoveSubscriberControl
              tenantId={tenantId}
              subscriber={subscriber}
            />
          </DataTableShell.Cell>
        </DataTableShell.Row>
      )}
    >
      <DataTableShell.Title id={titleId} count={t('order')}>
        {t('title')}
      </DataTableShell.Title>
      <DataTableShell.Footer>
        <span>{t('showing', toSubscribersRange(data))}</span>
        <Pagination
          page={page}
          totalPages={totalPages}
          pageHref={pageHref}
          hasStatus={false}
        />
      </DataTableShell.Footer>
    </DataTableShell>
  );
};
