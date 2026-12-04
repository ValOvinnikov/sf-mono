import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

type TDraftSave = {
  savedAt: TMaybeUndefined<Date>;
  matchesPublished: boolean;
};

const statusAfterSave = (
  status: TContentDocumentStatus,
  matchesPublished: boolean,
) => {
  if (matchesPublished) {
    return status === CONTENT_DOCUMENT_STATUS.CHANGED
      ? CONTENT_DOCUMENT_STATUS.PUBLISHED
      : status;
  }

  return status === CONTENT_DOCUMENT_STATUS.PUBLISHED
    ? CONTENT_DOCUMENT_STATUS.CHANGED
    : status;
};

export const useDocumentStatus = (
  loadedStatus: TContentDocumentStatus,
  { savedAt, matchesPublished }: TDraftSave,
) => {
  const [status, setStatus] = useState(loadedStatus);
  const [publishCount, setPublishCount] = useState(0);
  const [seenSavedAt, setSeenSavedAt] = useState(savedAt);

  if (savedAt !== seenSavedAt) {
    setSeenSavedAt(savedAt);
    if (savedAt) setStatus(statusAfterSave(status, matchesPublished));
  }

  return {
    status,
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
