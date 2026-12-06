'use client';

import { formatDate } from '@platform/utils/format-date/format-date';
import { formatLocalMoment } from '@platform/utils/format-local-moment/format-local-moment';
import { shortDateOptions } from '@platform/utils/short-date-options/short-date-options';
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
    const now = new Date();

    if (!isHydrated) {
      return format.dateTime(
        updatedAt,
        shortDateOptions({ date: updatedAt, now, isUtc: true }),
      );
    }

    const moment = formatLocalMoment(updatedAt, now, locale);
    return moment.isToday
      ? t('updatedToday', { time: moment.text })
      : formatDate(
          updatedAt,
          locale,
          shortDateOptions({ date: updatedAt, now }),
        );
  };

  return <time dateTime={updatedAt.toISOString()}>{text()}</time>;
};
