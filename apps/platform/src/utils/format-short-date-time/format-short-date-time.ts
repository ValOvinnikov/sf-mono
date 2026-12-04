import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { formatDate } from '@platform/utils/format-date/format-date';
import { shortDateOptions } from '@platform/utils/short-date-options/short-date-options';
import { LOCALE_BCP47_TAGS, type TLocaleIsoCode } from '@shinefold/config';

const DAY_MS = 86_400_000;
const TIME_ZONE = 'UTC';

const utcDayNumber = (date: Date) => Math.floor(date.getTime() / DAY_MS);

export type TFormatShortDateTimeInput = {
  date: Date;
  now: Date;
  locale: TLocaleIsoCode;
  yesterdayLabel: string;
};

/** Days are UTC days, as `formatDateTime` is UTC, so the server and the browser render the same text. */
export const formatShortDateTime = ({
  date,
  now,
  locale,
  yesterdayLabel,
}: TFormatShortDateTimeInput): string => {
  const daysAgo = utcDayNumber(now) - utcDayNumber(date);

  if (daysAgo <= 0) {
    return date.toLocaleTimeString(LOCALE_BCP47_TAGS[locale], {
      ...HOUR_MINUTE,
      timeZone: TIME_ZONE,
    });
  }
  if (daysAgo === 1) return yesterdayLabel;

  return formatDate(date, locale, shortDateOptions({ date, now, isUtc: true }));
};
