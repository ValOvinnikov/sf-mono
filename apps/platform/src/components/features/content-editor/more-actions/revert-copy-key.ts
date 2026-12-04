import {
  CONTENT_REVERT,
  CONTENT_REVERT_COPY,
  type TContentRevert,
  type TContentRevertCopy,
} from '@platform/constants/content-revert';

export const revertCopyKey = (
  revert: TContentRevert,
  isGoingLiveLater: boolean,
): TContentRevertCopy =>
  revert === CONTENT_REVERT.UNPUBLISH && isGoingLiveLater
    ? CONTENT_REVERT_COPY.CANCEL_SCHEDULE
    : revert;
