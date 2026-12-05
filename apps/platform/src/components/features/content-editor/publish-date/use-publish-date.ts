import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { PUBLISH_DATE_FIELD_BY_TYPE } from '@platform/constants/content-publish';
import { PUBLISH_DATE_FORMAT } from '@platform/utils/date-format-options/date-format-options';
import { storedMoment } from '@platform/utils/local-date-time/local-date-time';
import { useRelativeTimeTick } from '@platform/utils/use-relative-time-tick/use-relative-time-tick';
import { useTimeZone } from '@platform/utils/use-time-zone/use-time-zone';
import { useFormatter } from 'next-intl';

const isAheadOfNow = (moment: Date) => moment > new Date();

export const usePublishDate = () => {
  useRelativeTimeTick();
  const { document } = useContentDocumentForm();
  const format = useFormatter();
  const timeZone = useTimeZone();
  const fieldName = PUBLISH_DATE_FIELD_BY_TYPE[document._type];
  const date = fieldName ? storedMoment(document[fieldName]) : undefined;

  return {
    fieldName,
    date,
    isAhead: Boolean(date && isAheadOfNow(date)),
    isAheadOfNow,
    formatDate: (moment: Date) =>
      format.dateTime(moment, {
        ...PUBLISH_DATE_FORMAT,
        ...(timeZone && { timeZone }),
      }),
  };
};
