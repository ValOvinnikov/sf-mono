import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import {
  contentDocumentStatus,
  isLiveContentStatus,
} from '@platform/utils/content-document-status/content-document-status';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

type TLoadedDocumentStatus = {
  status: TContentDocumentStatus;
  publishedAt?: Date;
};

export const useDocumentStatus = (
  loaded: TLoadedDocumentStatus,
  savedAt: TMaybeUndefined<Date>,
) => {
  const [status, setStatus] = useState(loaded.status);
  const [publishedAt, setPublishedAt] = useState(loaded.publishedAt);
  const [publishCount, setPublishCount] = useState(0);

  return {
    status:
      savedAt && isLiveContentStatus(status)
        ? CONTENT_DOCUMENT_STATUS.CHANGED
        : status,
    publishedAt,
    publishCount,
    markPublished: (at?: Date) => {
      setPublishedAt(at);
      setStatus(
        contentDocumentStatus({
          hasDraft: false,
          hasPublished: true,
          publishedAt: at,
        }),
      );
      setPublishCount((count) => count + 1);
    },
    markChanged: () =>
      setStatus((current) =>
        current === CONTENT_DOCUMENT_STATUS.DRAFT
          ? current
          : CONTENT_DOCUMENT_STATUS.CHANGED,
      ),
    markUnpublished: () => {
      setPublishedAt(undefined);
      setStatus(CONTENT_DOCUMENT_STATUS.DRAFT);
    },
  };
};
