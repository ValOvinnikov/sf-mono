'use client';

import { DAY_MONTH_YEAR_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { formatDate } from '@platform/utils/format-date/format-date';
import { formatLocalMoment } from '@platform/utils/format-local-moment/format-local-moment';
import { useIsHydrated } from '@platform/utils/use-is-hydrated/use-is-hydrated';
import { useFormatter, useLocale, useTranslations } from 'next-intl';

export type TContentUpdatedAtProps = {
  updatedAt: Date;
};

export const ContentUpdatedAt = ({ updatedAt }: TContentUpdatedAtProps) => {
  const t = useTranslations('contentList');
  const locale = useLocale();
  const format = useFormatter();
  const isHydrated = useIsHydrated();

  const text = () => {
    if (!isHydrated) {
      return format.dateTime(updatedAt, DAY_MONTH_YEAR_SHORT_UTC);
    }

    const moment = formatLocalMoment(updatedAt, new Date(), locale);
    return moment.isToday
      ? t('updatedToday', { time: moment.text })
      : formatDate(updatedAt, locale);
  };

  return <time dateTime={updatedAt.toISOString()}>{text()}</time>;
};
