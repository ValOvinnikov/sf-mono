import type { TReadPostSendStatus } from '@platform/server/content/read-post-send-status-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import {
  CLAIM_CHECKS_AFTER_PUBLISH,
  isOutcomeSuccess,
  NEWSLETTER_SEND_STATUS,
  SEND_STATUS_REFRESH_MS,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useCallback, useEffect, useState } from 'react';

type TStatusRead = {
  status: TMaybeUndefined<TNewsletterPostSendStatus>;
  hasFailed: boolean;
};

export type TPostSendStatusState = {
  isLoading: boolean;
  hasReadFailed: boolean;
  isAwaitingClaim: boolean;
  status: TMaybeUndefined<TNewsletterPostSendStatus>;
  refresh: () => void;
};

export const usePostSendStatus = (
  readStatus: TReadPostSendStatus,
  publishCount: number,
): TPostSendStatusState => {
  const [read, setRead] = useState<TStatusRead>();
  const [refreshCount, setRefreshCount] = useState(0);
  const [seenPublishCount, setSeenPublishCount] = useState(publishCount);
  const [claimChecksLeft, setClaimChecksLeft] = useState(0);
  const refresh = useCallback(() => {
    setRefreshCount((count) => count + 1);
  }, []);

  if (seenPublishCount !== publishCount) {
    setSeenPublishCount(publishCount);
    setClaimChecksLeft(CLAIM_CHECKS_AFTER_PUBLISH);
  }

  useEffect(() => {
    let isCurrent = true;
    void settleAction(readStatus()).then((result) => {
      if (!isCurrent) return;
      setRead((previous) =>
        isOutcomeSuccess(result)
          ? { status: result, hasFailed: false }
          : { status: previous?.status, hasFailed: true },
      );
    });
    return () => {
      isCurrent = false;
    };
  }, [readStatus, publishCount, refreshCount]);

  const status = read?.status;
  const isSending = status?.status === NEWSLETTER_SEND_STATUS.SENDING;
  const isAwaitingClaim =
    claimChecksLeft > 0 && status?.status === NEWSLETTER_SEND_STATUS.NONE;

  useEffect(() => {
    if (!isSending && !isAwaitingClaim) return;
    const timer = setTimeout(() => {
      if (isAwaitingClaim) setClaimChecksLeft((left) => left - 1);
      refresh();
    }, SEND_STATUS_REFRESH_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [isSending, isAwaitingClaim, read, refresh]);

  return {
    isLoading: !read,
    hasReadFailed: Boolean(read?.hasFailed && !status),
    isAwaitingClaim,
    status,
    refresh,
  };
};
