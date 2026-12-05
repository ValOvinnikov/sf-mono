import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { useCanManage } from '@platform/context/content-viewer-provider';
import { formatDate } from '@platform/utils/format-date/format-date';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  NEWSLETTER_SEND_STATUS,
  NEWSLETTER_SKIP_REASON,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type TStatusLink = { href: string; label: string };

type TStatusLine = { message: ReactNode; link?: TStatusLink };

type TStatusCopy = ReturnType<typeof useTranslations<'postNewsletter'>>;

type TSkippedStatus = Extract<
  TNewsletterPostSendStatus,
  { status: typeof NEWSLETTER_SEND_STATUS.SKIPPED }
>;

const strong = (chunks: ReactNode) => <strong>{chunks}</strong>;

const skippedLink = (
  { skipReason, sendingOffCause }: TSkippedStatus,
  t: TStatusCopy,
  canManage: boolean,
): TMaybeUndefined<TStatusLink> => {
  const subscribers = adminRoutes.dashboardSubscribers();

  switch (skipReason) {
    case NEWSLETTER_SKIP_REASON.OVER_SUBSCRIBER_BAND:
    case NEWSLETTER_SKIP_REASON.OVER_MONTHLY_ALLOWANCE:
      return { href: subscribers, label: t('link.openSubscribers') };
    case NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF:
      return canManage && sendingOffCause === skipReason
        ? {
            href: adminRoutes.dashboardFeatures(),
            label: t('link.openFeatures'),
          }
        : undefined;
    case NEWSLETTER_SKIP_REASON.SENDING_OFF:
      return sendingOffCause === skipReason
        ? { href: subscribers, label: t('link.turnOnInSubscribers') }
        : undefined;
    default:
      return undefined;
  }
};

const skippedLine = (
  status: TSkippedStatus,
  t: TStatusCopy,
  canManage: boolean,
): TStatusLine => ({
  message: t.rich(`status.skipped.${status.skipReason}`, {
    strong,
    bandCeiling:
      status.skipReason === NEWSLETTER_SKIP_REASON.OVER_SUBSCRIBER_BAND
        ? status.bandCeiling
        : 0,
  }),
  link: skippedLink(status, t, canManage),
});

const statusLine = (
  status: TNewsletterPostSendStatus,
  t: TStatusCopy,
  day: (iso: string) => string,
  canManage: boolean,
): TMaybeUndefined<TStatusLine> => {
  switch (status.status) {
    case NEWSLETTER_SEND_STATUS.NONE:
      return undefined;
    case NEWSLETTER_SEND_STATUS.SENT:
      return {
        message: t.rich('status.sent', {
          strong,
          count: status.recipients,
          date: day(status.settledAt),
        }),
      };
    case NEWSLETTER_SEND_STATUS.SCHEDULED:
      return {
        message: t.rich('status.scheduled', {
          strong,
          date: day(status.scheduledFor),
        }),
      };
    case NEWSLETTER_SEND_STATUS.SENDING: {
      const { sent = 0, recipients } = status;
      return {
        message: isUndefined(recipients)
          ? t('status.checking')
          : t('status.sending', { sent, recipients }),
      };
    }
    case NEWSLETTER_SEND_STATUS.FAILED: {
      const { sent, recipients } = status;
      return {
        message: isUndefined(recipients)
          ? t.rich('status.failedBeforeAny', { strong })
          : t('status.failedPartWay', { sent, recipients }),
      };
    }
    case NEWSLETTER_SEND_STATUS.SKIPPED:
      return skippedLine(status, t, canManage);
  }
};

type TPostSendStatusLineProps = { status: TNewsletterPostSendStatus };

export const PostSendStatusLine = ({ status }: TPostSendStatusLineProps) => {
  const t = useTranslations('postNewsletter');
  const locale = useLocale();
  const canManage = useCanManage();
  const line = statusLine(
    status,
    t,
    (iso) => formatDate(new Date(iso), locale),
    canManage,
  );

  if (!line) return null;

  const { message, link } = line;

  return (
    <>
      <Text>{message}</Text>
      {link && <TextLink href={link.href}>{link.label}</TextLink>}
    </>
  );
};
