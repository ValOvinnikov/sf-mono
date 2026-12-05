import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';
import { utcNextMonthStart } from '@shinefold/utils/date';
import type { useFormatter } from 'next-intl';

export const allowanceResetsOn = (
  format: Pick<ReturnType<typeof useFormatter>, 'dateTime'>,
) => format.dateTime(utcNextMonthStart(new Date()), DAY_MONTH_LONG_UTC);
