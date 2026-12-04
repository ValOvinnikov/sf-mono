import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import {
  PUBLISH_DATE_CLOCK_INTERVAL_MS,
  PUBLISH_DATE_FIELD_BY_TYPE,
} from '@platform/constants/content-editor';
import {
  DAY_MONTH_SHORT_UTC,
  HOUR_MINUTE,
} from '@platform/utils/date-format-options/date-format-options';
import { storedMoment } from '@platform/utils/local-date-time/local-date-time';
import { useTimeZone } from '@platform/utils/use-time-zone/use-time-zone';
import { useFormatter, useNow } from 'next-intl';

export const usePublishDate = () => {
  const { document } = useContentDocumentForm();
  const now = useNow({ updateInterval: PUBLISH_DATE_CLOCK_INTERVAL_MS });
  const format = useFormatter();
  const timeZone = useTimeZone();
  const fieldName = PUBLISH_DATE_FIELD_BY_TYPE[document._type];
  const date = fieldName ? storedMoment(document[fieldName]) : undefined;
  const isAheadOfNow = (moment: Date) => moment > now;

  return {
    fieldName,
    date,
    isAhead: Boolean(date && isAheadOfNow(date)),
    isAheadOfNow,
    formatDate: (moment: Date) =>
      format.dateTime(moment, {
        ...DAY_MONTH_SHORT_UTC,
        ...HOUR_MINUTE,
        ...(timeZone && { timeZone }),
      }),
  };
};
