import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

export const useDocumentStatus = (
  loadedStatus: TContentDocumentStatus,
  savedAt: TMaybeUndefined<Date>,
) => {
  const [status, setStatus] = useState(loadedStatus);
  const [publishCount, setPublishCount] = useState(0);

  return {
    status:
      savedAt && status === CONTENT_DOCUMENT_STATUS.PUBLISHED
        ? CONTENT_DOCUMENT_STATUS.CHANGED
        : status,
    publishCount,
    markPublished: () => {
      setStatus(CONTENT_DOCUMENT_STATUS.PUBLISHED);
      setPublishCount((count) => count + 1);
    },
    markChanged: () =>
      setStatus((current) =>
        current === CONTENT_DOCUMENT_STATUS.DRAFT
          ? current
          : CONTENT_DOCUMENT_STATUS.CHANGED,
      ),
    markUnpublished: () => setStatus(CONTENT_DOCUMENT_STATUS.DRAFT),
  };
};
