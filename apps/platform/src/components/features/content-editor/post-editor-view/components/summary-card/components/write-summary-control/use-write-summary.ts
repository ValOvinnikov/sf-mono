'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  POST_PUBLICATION,
  POST_SUMMARY_REFUSAL,
} from '@platform/constants/post-summary';
import { useToast } from '@platform/context/toast-provider';
import type { TWritePostSummaryAgainResult } from '@platform/server/content/write-post-summary-again-action';
import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { utcNextMonthStart } from '@shinefold/utils/date';
import { hasBlockText } from '@shinefold/utils/portable-text';
import { useFormatter, useTranslations } from 'next-intl';

export const useWriteSummary = ({
  current: { summary, publication, allowance },
  writeAgain,
  reload,
}: TPostSummaryControl) => {
  const t = useTranslations('postEditor.summary.write');
  const format = useFormatter();
  const toast = useToast();
  const { markChanged } = useContentDocumentForm();
  const isLive = publication === POST_PUBLICATION.LIVE;
  const hasSummary = hasBlockText(summary);

  const notLiveReason = () => t('locked.notLive');

  const allowanceUsedReason = () =>
    t('locked.allowanceUsed', {
      total: allowance.total,
      date: format.dateTime(utcNextMonthStart(new Date()), DAY_MONTH_LONG_UTC),
    });

  const lockReason = (): TMaybeUndefined<string> => {
    if (!isLive) return notLiveReason();

    return allowance.left > 0 ? undefined : allowanceUsedReason();
  };

  const failureMessage = (result: TWritePostSummaryAgainResult) => {
    if (!isOutcomeRefused(result)) return t('failed');
    if (result.reason === POST_SUMMARY_REFUSAL.ALLOWANCE_USED) {
      return allowanceUsedReason();
    }

    return result.reason === POST_SUMMARY_REFUSAL.NOT_LIVE
      ? notLiveReason()
      : t('failed');
  };

  return {
    isOffered: hasSummary || isLive,
    hasSummary,
    left: allowance.left,
    lockReason: lockReason(),
    write: async () => {
      const result = await settleAction(writeAgain());
      if (isOutcomeSuccess(result)) {
        markChanged();
        toast.success({ message: t('written') });
      } else {
        toast.error({ message: failureMessage(result) });
      }
      await reload();
    },
  };
};
