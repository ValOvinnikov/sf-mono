import { DAY_MONTH_YEAR_SHORT } from '@platform/utils/date-format-options/date-format-options';
import { LOCALE_BCP47_TAGS, type TLocaleIsoCode } from '@shinefold/config';

export const formatDate = (
  date: Date,
  locale: TLocaleIsoCode,
  options: Intl.DateTimeFormatOptions = DAY_MONTH_YEAR_SHORT,
): string => date.toLocaleDateString(LOCALE_BCP47_TAGS[locale], options);
