import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';

type TContentDocumentCopies = {
  hasDraft: boolean;
  hasPublished: boolean;
  publishedAt?: Date;
};

export const contentDocumentStatus = (
  { hasDraft, hasPublished, publishedAt }: TContentDocumentCopies,
  now: Date = new Date(),
): TContentDocumentStatus => {
  if (!hasPublished) {
    return CONTENT_DOCUMENT_STATUS.DRAFT;
  }

  if (hasDraft) {
    return CONTENT_DOCUMENT_STATUS.CHANGED;
  }

  return publishedAt && publishedAt > now
    ? CONTENT_DOCUMENT_STATUS.SCHEDULED
    : CONTENT_DOCUMENT_STATUS.PUBLISHED;
};

export const isLiveContentStatus = (status: TContentDocumentStatus) =>
  status === CONTENT_DOCUMENT_STATUS.PUBLISHED ||
  status === CONTENT_DOCUMENT_STATUS.SCHEDULED;
