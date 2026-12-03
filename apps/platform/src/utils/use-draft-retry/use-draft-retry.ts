import { CONTENT_DRAFT_RETRY_DELAYS_MS } from '@platform/constants/content-draft-save';
import { isUndefined } from '@shinefold/utils/primitives';
import { useEffect, useEffectEvent } from 'react';

type TDraftRetryOptions = {
  failures: number;
  canRetry: boolean;
  retry: () => void;
};

export const useDraftRetry = ({
  failures,
  canRetry,
  retry,
}: TDraftRetryOptions) => {
  const retryLatest = useEffectEvent(retry);

  useEffect(() => {
    if (!canRetry || failures === 0) return;

    const resume = () => retryLatest();
    const retryDelay = CONTENT_DRAFT_RETRY_DELAYS_MS[failures - 1];
    if (isUndefined(retryDelay)) {
      window.addEventListener('online', resume);
      return () => window.removeEventListener('online', resume);
    }

    const timer = setTimeout(resume, retryDelay);
    return () => clearTimeout(timer);
  }, [failures, canRetry]);
};
