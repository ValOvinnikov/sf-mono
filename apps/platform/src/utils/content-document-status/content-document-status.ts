import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';

export const contentDocumentStatus = ({
  hasDraft,
  hasPublished,
}: {
  hasDraft: boolean;
  hasPublished: boolean;
}): TContentDocumentStatus => {
  if (!hasPublished) {
    return CONTENT_DOCUMENT_STATUS.DRAFT;
  }

  return hasDraft
    ? CONTENT_DOCUMENT_STATUS.CHANGED
    : CONTENT_DOCUMENT_STATUS.PUBLISHED;
};
