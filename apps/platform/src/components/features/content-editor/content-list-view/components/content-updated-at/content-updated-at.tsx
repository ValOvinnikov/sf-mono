'use client';

import {
  DAY_MONTH_SHORT,
  DAY_MONTH_SHORT_UTC,
  DAY_MONTH_YEAR_SHORT,
  DAY_MONTH_YEAR_SHORT_UTC,
} from '@platform/utils/date-format-options/date-format-options';
import { formatLocalMoment } from '@platform/utils/format-local-moment/format-local-moment';
import { useIsHydrated } from '@platform/utils/use-is-hydrated/use-is-hydrated';
import { LOCALE_BCP47_TAGS } from '@shinefold/config';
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
      const isThisYear = updatedAt.getUTCFullYear() === now.getUTCFullYear();
      return format.dateTime(
        updatedAt,
        isThisYear ? DAY_MONTH_SHORT_UTC : DAY_MONTH_YEAR_SHORT_UTC,
      );
    }

    const moment = formatLocalMoment(updatedAt, now, locale);
    if (moment.isToday) return t('updatedToday', { time: moment.text });

    const isThisYear = updatedAt.getFullYear() === now.getFullYear();
    return updatedAt.toLocaleDateString(
      LOCALE_BCP47_TAGS[locale],
      isThisYear ? DAY_MONTH_SHORT : DAY_MONTH_YEAR_SHORT,
    );
  };

  return <time dateTime={updatedAt.toISOString()}>{text()}</time>;
};
