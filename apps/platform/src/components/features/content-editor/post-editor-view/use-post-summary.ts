'use client';

import {
  POST_PUBLICATION,
  POST_SUMMARY_POLL,
  POST_SUMMARY_STATE,
  type TPostSummaryState,
} from '@platform/constants/post-summary';
import type { TPostSummaryRead } from '@platform/server/content/load-post-summary';
import type { TReadPostSummary } from '@platform/server/content/read-post-summary-action';
import type { TSavePostSummary } from '@platform/server/content/save-post-summary-result';
import type { TWritePostSummaryAgain } from '@platform/server/content/write-post-summary-again-action';
import { usePolledValue } from '@platform/utils/use-polled-value/use-polled-value';
import { hasBlockText } from '@shinefold/utils/portable-text';
import { useState } from 'react';

export type TPostSummarySetup = {
  loaded: TPostSummaryRead;
  read: TReadPostSummary;
  save: TSavePostSummary;
  writeAgain: TWritePostSummaryAgain;
};

const toSummaryState = (
  { summary, isToReview, publication, isAiOff }: TPostSummaryRead,
  isWriting: boolean,
): TPostSummaryState => {
  if (isWriting) return POST_SUMMARY_STATE.WRITING;
  if (hasBlockText(summary)) {
    return isToReview && !isAiOff
      ? POST_SUMMARY_STATE.TO_REVIEW
      : POST_SUMMARY_STATE.HAS_SUMMARY;
  }
  if (isAiOff) return POST_SUMMARY_STATE.NO_SUMMARY;
  if (publication === POST_PUBLICATION.UNPUBLISHED) {
    return POST_SUMMARY_STATE.BEFORE_FIRST_PUBLISH;
  }

  return publication === POST_PUBLICATION.SCHEDULED
    ? POST_SUMMARY_STATE.WAITING_TO_GO_LIVE
    : POST_SUMMARY_STATE.NO_SUMMARY;
};

export const usePostSummary = (
  { loaded, read, save, writeAgain }: TPostSummarySetup,
  postId: string,
) => {
  const [isWriting, setIsWriting] = useState(false);
  const { value, setValue, restart, isExhausted } = usePolledValue(
    postId,
    loaded,
    () => read(),
    {
      ...POST_SUMMARY_POLL,
      isActive: ({ summary }) => isWriting && !hasBlockText(summary),
    },
  );
  const isStillWriting =
    isWriting && !isExhausted && !hasBlockText(value.summary);

  const reload = async () => {
    const next = await read().catch(() => undefined);
    if (next) setValue(next);
    return next;
  };

  return {
    current: value,
    state: toSummaryState(value, isStillWriting),
    save,
    writeAgain,
    reload,
    reloadAfterPublish: async () => {
      const wasUnpublished = value.publication === POST_PUBLICATION.UNPUBLISHED;
      const next = await reload();
      if (
        wasUnpublished &&
        next?.publication === POST_PUBLICATION.LIVE &&
        !next.isAiOff &&
        !hasBlockText(next.summary)
      ) {
        setIsWriting(true);
        restart();
      }
    },
  };
};

export type TPostSummaryControl = ReturnType<typeof usePostSummary>;
