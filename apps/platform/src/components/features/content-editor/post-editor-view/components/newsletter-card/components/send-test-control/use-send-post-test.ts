import { useToast } from '@platform/context/toast-provider';
import type { TSendPostTest } from '@platform/server/content/send-post-test-action';
import { formatLocalMoment } from '@platform/utils/format-local-moment/format-local-moment';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import {
  isOutcomeRefused,
  isOutcomeSuccess,
  NEWSLETTER_TEST_SEND_REFUSAL,
} from '@shinefold/config';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';

export const useSendPostTest = (
  sendTest: TSendPostTest,
  saveNow: () => Promise<boolean>,
) => {
  const t = useTranslations('postNewsletter.test');
  const locale = useLocale();
  const toast = useToast();
  const [isSending, startTransition] = useTransition();

  const send = () =>
    startTransition(async () => {
      if (!(await saveNow())) {
        toast.error({ message: t('failedToast') });
        return;
      }
      const result = await settleAction(sendTest());
      if (isOutcomeSuccess(result)) {
        toast.success({ message: t('sentToast', { email: result.recipient }) });
      } else if (
        isOutcomeRefused(result) &&
        result.reason === NEWSLETTER_TEST_SEND_REFUSAL.RATE_LIMITED
      ) {
        const { text: time } = formatLocalMoment(
          new Date(result.retryAt),
          new Date(),
          locale,
        );
        toast.error({ message: t('rateLimitedToast', { time }) });
      } else {
        toast.error({ message: t('failedToast') });
      }
    });

  return { send, isSending };
};
