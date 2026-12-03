import { ConfirmDialog } from '@platform/components/shared/confirm-dialog';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useToast } from '@platform/context/toast-provider';
import type { TSendPostNow } from '@platform/server/content/send-post-now-action';
import { DAY_MONTH_YEAR_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import {
  isOutcomeSuccess,
  NEWSLETTER_SEND_NOW_REFUSAL,
  SIZE,
  type TNewsletterSendNowEligibility,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { okResult } from '@shinefold/utils/result';
import { useFormatter, useTranslations } from 'next-intl';

export type TOfferedSendNow = Extract<
  TNewsletterSendNowEligibility,
  { isOffered: true }
>;

type TSendEmailsControlProps = {
  eligibility: TOfferedSendNow;
  confirmedCount: number;
  sendNow: TSendPostNow;
  onSettled: () => void;
};

export const SendEmailsControl = ({
  eligibility,
  confirmedCount,
  sendNow,
  onSettled,
}: TSendEmailsControlProps) => {
  const t = useTranslations('postNewsletter');
  const format = useFormatter();
  const toast = useToast();

  const disabledReason = (): TMaybeUndefined<string> => {
    switch (eligibility.disabledBy) {
      case undefined:
        return undefined;
      case NEWSLETTER_SEND_NOW_REFUSAL.NEWSLETTER_OFF:
      case NEWSLETTER_SEND_NOW_REFUSAL.SENDING_OFF:
        return t(`disabled.${eligibility.disabledBy}`);
      case NEWSLETTER_SEND_NOW_REFUSAL.OVER_BAND:
        return t('disabled.OVER_BAND', {
          bandCeiling: eligibility.bandCeiling,
        });
      case NEWSLETTER_SEND_NOW_REFUSAL.OVER_MONTH:
        return t('disabled.OVER_MONTH', {
          emailsNeeded: eligibility.emailsNeeded,
          emailsLeft: eligibility.emailsLeft,
          date: format.dateTime(
            new Date(eligibility.resetsAt),
            DAY_MONTH_YEAR_SHORT_UTC,
          ),
        });
    }
  };

  const send = async () => {
    const result = await settleAction(sendNow());
    if (isOutcomeSuccess(result)) {
      toast.success({ message: t('startedToast', { count: confirmedCount }) });
    } else {
      toast.error({ message: t('refusedToast') });
    }
    onSettled();
    return okResult();
  };

  return (
    <ConfirmDialog onConfirm={send} tone={BUTTON_VARIANT.PRIMARY}>
      <ConfirmDialog.Trigger
        variant={BUTTON_VARIANT.SECONDARY}
        size={SIZE.SM}
        disabledReason={disabledReason()}
      >
        {t('sendEmails')}
      </ConfirmDialog.Trigger>
      {!eligibility.disabledBy && (
        <ConfirmDialog.Content
          title={t('confirmTitle', { count: confirmedCount })}
          description={t('confirmBody', {
            count: confirmedCount,
            left: eligibility.emailsLeft,
          })}
          confirmButtonLabel={t('sendEmails')}
          confirmingButtonLabel={t('sendingEmails')}
        />
      )}
    </ConfirmDialog>
  );
};
