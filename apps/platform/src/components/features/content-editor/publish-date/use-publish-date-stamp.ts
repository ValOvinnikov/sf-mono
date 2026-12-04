import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

import { usePublishDate } from './use-publish-date';

type TPublishDateStamp = {
  publishedAt: TMaybeUndefined<Date>;
  stamped?: TContentDocument;
};

export const usePublishDateStamp = () => {
  const { writeFieldValueNow, setFieldValue } = useContentDocumentForm();
  const { fieldName, date } = usePublishDate();

  return {
    stamp: (): TPublishDateStamp => {
      if (!fieldName || date) return { publishedAt: date };
      const stampedAt = new Date();
      return {
        publishedAt: stampedAt,
        stamped: writeFieldValueNow(
          [{ name: fieldName }],
          stampedAt.toISOString(),
        ),
      };
    },
    unstamp: () => {
      if (fieldName) setFieldValue([{ name: fieldName }], undefined);
    },
  };
};
