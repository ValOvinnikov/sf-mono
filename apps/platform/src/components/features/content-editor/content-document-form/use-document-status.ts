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

type TDraftSave = {
  savedAt: TMaybeUndefined<Date>;
  matchesPublished: boolean;
};

const statusAfterSave = (
  status: TContentDocumentStatus,
  matchesPublished: boolean,
  publishedAt: TMaybeUndefined<Date>,
) => {
  if (matchesPublished) {
    return status === CONTENT_DOCUMENT_STATUS.CHANGED
      ? contentDocumentStatus({
          hasDraft: false,
          hasPublished: true,
          publishedAt,
        })
      : status;
  }

  return isLiveContentStatus(status) ? CONTENT_DOCUMENT_STATUS.CHANGED : status;
};

export const useDocumentStatus = (
  loaded: TLoadedDocumentStatus,
  { savedAt, matchesPublished }: TDraftSave,
) => {
  const [status, setStatus] = useState(loaded.status);
  const [publishedAt, setPublishedAt] = useState(loaded.publishedAt);
  const [publishCount, setPublishCount] = useState(0);
  const [seenSavedAt, setSeenSavedAt] = useState(savedAt);

  if (savedAt !== seenSavedAt) {
    setSeenSavedAt(savedAt);
    if (savedAt) {
      setStatus(statusAfterSave(status, matchesPublished, publishedAt));
    }
  }

  return {
    status,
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
