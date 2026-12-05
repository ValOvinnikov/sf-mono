import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-context';
import { Card } from '@platform/components/shared/card';
import { GrowthBadge } from '@platform/components/shared/growth-badge';
import { Text } from '@platform/components/shared/text';
import { UpgradeLinkButton } from '@platform/components/shared/upgrade-link-button';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { POST_FIELD } from '@platform/constants/post-editor';
import type { TReadPostSendStatus } from '@platform/server/content/read-post-send-status-action';
import type { TSendPostNow } from '@platform/server/content/send-post-now-action';
import type { TSendPostTest } from '@platform/server/content/send-post-test-action';
import {
  NEWSLETTER_SEND_STATUS,
  NEWSLETTER_SKIP_REASON,
} from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { PostSendStatusLine } from './components/post-send-status-line/post-send-status-line';
import { SendEmailsControl } from './components/send-emails-control/send-emails-control';
import { SendTestControl } from './components/send-test-control/send-test-control';
import { newsletterCardVariants } from './newsletter-card-variants';
import { usePostSendStatus } from './use-post-send-status';

const SEND_FIELD_PATH = [POST_FIELD.SEND_TO_SUBSCRIBERS];

export type TPostNewsletterSetup = {
  readStatus: TReadPostSendStatus;
  sendNow: TSendPostNow;
  sendTest: TSendPostTest;
  isNewsletterInPlan: boolean;
};

type TNewsletterCardProps = { setup: TPostNewsletterSetup };

export const NewsletterCard = ({
  setup: { readStatus, sendNow, sendTest, isNewsletterInPlan },
}: TNewsletterCardProps) => {
  const t = useTranslations('postNewsletter');
  const { publishCount, readOnlyNoticeId } = useContentDocumentForm();
  const { status, isLoading, hasReadFailed, isAwaitingClaim, refresh } =
    usePostSendStatus(readStatus, publishCount);
  const offCause = status?.sendingOffCause;
  const isNotInPlan = offCause === NEWSLETTER_SKIP_REASON.NOT_IN_PLAN;
  const hasSwitch =
    !isLoading && (!status || status.status === NEWSLETTER_SEND_STATUS.NONE);
  const offer = status?.sendNow;
  const sendOffer =
    offer?.isOffered && !isAwaitingClaim && !readOnlyNoticeId
      ? offer
      : undefined;
  const { body, actions } = newsletterCardVariants();

  return (
    <Card>
      <Card.Header
        title={t('title')}
        actions={isNotInPlan && <GrowthBadge />}
      />
      <Card.Body className={body()}>
        <div role={ARIA_ROLE.STATUS}>
          {isLoading && <Text>{t('status.checking')}</Text>}
          {hasReadFailed && <Text>{t('status.readFailed')}</Text>}
          {status && <PostSendStatusLine status={status} />}
        </div>
        {hasSwitch && (
          <ContentField
            path={SEND_FIELD_PATH}
            copy={{
              hint: t('switchDescription', {
                count: status?.confirmedCount ?? 0,
              }),
            }}
            lockReason={offCause && t(`lock.${offCause}`)}
          />
        )}
        <div className={actions()}>
          {isNotInPlan && (
            <UpgradeLinkButton>{t('seePlans')}</UpgradeLinkButton>
          )}
          {status && sendOffer && (
            <SendEmailsControl
              eligibility={sendOffer}
              confirmedCount={status.confirmedCount}
              sendNow={sendNow}
              onSettled={refresh}
            />
          )}
          {!readOnlyNoticeId && (
            <SendTestControl
              sendTest={sendTest}
              planLockReason={
                isNewsletterInPlan ? undefined : t('lock.NOT_IN_PLAN')
              }
              isPlanLockExplained={hasSwitch && isNotInPlan}
            />
          )}
        </div>
      </Card.Body>
    </Card>
  );
};
