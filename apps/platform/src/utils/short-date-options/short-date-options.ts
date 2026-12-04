import {
  DAY_MONTH_SHORT,
  DAY_MONTH_SHORT_UTC,
  DAY_MONTH_YEAR_SHORT,
  DAY_MONTH_YEAR_SHORT_UTC,
} from '@platform/utils/date-format-options/date-format-options';

export type TShortDateOptionsInput = {
  date: Date;
  now: Date;
  isUtc?: boolean;
};

export const shortDateOptions = ({
  date,
  now,
  isUtc = false,
}: TShortDateOptionsInput) => {
  const yearOf = (value: Date) =>
    isUtc ? value.getUTCFullYear() : value.getFullYear();

  if (yearOf(date) === yearOf(now)) {
    return isUtc ? DAY_MONTH_SHORT_UTC : DAY_MONTH_SHORT;
  }
  return isUtc ? DAY_MONTH_YEAR_SHORT_UTC : DAY_MONTH_YEAR_SHORT;
};
