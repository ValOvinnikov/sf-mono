'use client';

import { DAY_MONTH_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { useTimeZone } from '@platform/utils/use-time-zone/use-time-zone';
import { useFormatter, useTranslations } from 'next-intl';

export type TScheduledOnProps = {
  publishedAt: Date;
};

export const ScheduledOn = ({ publishedAt }: TScheduledOnProps) => {
  const t = useTranslations('contentEditor');
  const format = useFormatter();
  const timeZone = useTimeZone();
  const date = format.dateTime(
    publishedAt,
    timeZone ? { ...DAY_MONTH_SHORT_UTC, timeZone } : DAY_MONTH_SHORT_UTC,
  );

  return t('scheduledOn', { date });
};
