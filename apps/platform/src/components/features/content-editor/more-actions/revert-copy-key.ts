import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import {
  CONTENT_REVERT,
  CONTENT_REVERT_COPY,
  type TContentRevert,
  type TContentRevertCopy,
} from '@platform/constants/content-revert';

export const revertCopyKey = (
  revert: TContentRevert,
  status: TContentDocumentStatus,
): TContentRevertCopy =>
  revert === CONTENT_REVERT.UNPUBLISH &&
  status === CONTENT_DOCUMENT_STATUS.SCHEDULED
    ? CONTENT_REVERT_COPY.CANCEL_SCHEDULE
    : revert;
