import {
  DAY_MONTH_SHORT_UTC,
  PUBLISH_DATE_FORMAT,
} from '@platform/utils/date-format-options/date-format-options';
import { LOCALE_ISO_CODES } from '@shinefold/config';
import { createFormatter } from 'next-intl';

const LOCAL_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;

const localFormatter = createFormatter({ locale: LOCALE_ISO_CODES.EN });

export const formatMockPublishDate = (moment: Date) =>
  localFormatter.dateTime(moment, {
    ...PUBLISH_DATE_FORMAT,
    timeZone: LOCAL_TIME_ZONE,
  });

export const formatMockScheduledOnDate = (moment: Date) =>
  localFormatter.dateTime(moment, {
    ...DAY_MONTH_SHORT_UTC,
    timeZone: LOCAL_TIME_ZONE,
  });
