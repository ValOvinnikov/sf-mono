import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import messages from '@platform/i18n/messages/en.json';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import {
  mockPostNewsletterActions,
  newsletterLine,
} from '@platform/testing/content-editor/post-newsletter-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { formatDate } from '@platform/utils/format-date/format-date';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  ACTION_OUTCOME,
  LOCALE_ISO_CODES,
  NEWSLETTER_SEND_NOW_REFUSAL,
  NEWSLETTER_SEND_STATUS,
  NEWSLETTER_SKIP_REASON,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';
import {
  MOCK_BAND_CEILING,
  MOCK_CONFIRMED_COUNT,
  MOCK_EMAILS_LEFT,
  MOCK_RECIPIENTS,
  MOCK_SEND_DATE,
  mockNewsletterPostSendStatus,
} from '@shinefold/config/testing/newsletter-post-send-status';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { NewsletterCard, type TPostNewsletterActions } from './newsletter-card';

const COPY = messages.postNewsletter;
const SWITCH_NAME = {
  name: messages.contentModel.page_post.fields.sendToSubscribers.label,
};
const SEND_EMAILS = { name: COPY.sendEmails };
const MOCK_SENT_COUNT = MOCK_RECIPIENTS - 1;
const MOCK_READ_ONLY_NOTICE_ID = 'archived-notice';
const SEND_OFFER = { isOffered: true, emailsLeft: MOCK_EMAILS_LEFT } as const;

const renderCard = (
  status: TNewsletterPostSendStatus,
  readOnlyNoticeId?: string,
): TPostNewsletterActions => {
  const actions = mockPostNewsletterActions(status);
  renderInContentDocumentForm(<NewsletterCard actions={actions} />, {
    document: mockPostDocument(),
    readOnlyNoticeId,
  });
  return actions;
};

const statusRegion = async () => {
  const card = screen.getByRole('region', { name: COPY.title });
  await waitFor(() => {
    const status = within(card).getByRole('status');
    expect(status).not.toHaveTextContent(COPY.status.checking);
  });
  return within(card).getByRole('status');
};

const sendDay = () => formatDate(new Date(MOCK_SEND_DATE), LOCALE_ISO_CODES.EN);

describe(`<${NewsletterCard.name}/>`, () => {
  it('describes the switch with the count of confirmed subscribers', async () => {
    renderCard(mockNewsletterPostSendStatus());

    const toggle = await screen.findByRole('switch', {
      ...SWITCH_NAME,
      description: newsletterLine('switchDescription', {
        count: MOCK_CONFIRMED_COUNT,
      }),
    });

    expect(toggle).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
  });

  it('speaks of your confirmed subscribers when there are none', async () => {
    renderCard(mockNewsletterPostSendStatus(undefined, { confirmedCount: 0 }));

    const toggle = await screen.findByRole('switch', {
      ...SWITCH_NAME,
      description: newsletterLine('switchDescription', { count: 0 }),
    });

    expect(toggle).toBeInTheDocument();
  });

  it('locks the switch behind Growth on a plan without Newsletter', async () => {
    renderCard(
      mockNewsletterPostSendStatus(undefined, {
        sendingOffCause: NEWSLETTER_SKIP_REASON.NOT_IN_PLAN,
      }),
    );

    const toggle = await screen.findByRole('switch', SWITCH_NAME);
    const reason = screen.getByText(COPY.lock.NOT_IN_PLAN);
    const badge = screen.getByText(messages.growthBadge.label);
    const plans = screen.getByRole('link', { name: COPY.seePlans });

    expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    expect(reason).toBeVisible();
    expect(badge).toBeVisible();
    expect(plans).toHaveAttribute('href', adminRoutes.dashboardUpgrade());
  });

  it('locks the switch with its cause while emailing posts is off', async () => {
    renderCard(
      mockNewsletterPostSendStatus(undefined, {
        sendingOffCause: NEWSLETTER_SKIP_REASON.SENDING_OFF,
      }),
    );

    const toggle = await screen.findByRole('switch', SWITCH_NAME);
    const reason = screen.getByText(COPY.lock.SENDING_OFF);

    expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    expect(reason).toBeVisible();
  });

  it('replaces the switch with when, and to how many, the post was emailed', async () => {
    renderCard(
      mockNewsletterPostSendStatus({
        status: NEWSLETTER_SEND_STATUS.SENT,
        recipients: MOCK_RECIPIENTS,
        settledAt: MOCK_SEND_DATE,
      }),
    );

    const status = await statusRegion();
    const toggle = screen.queryByRole('switch');

    expect(status).toHaveTextContent(
      newsletterLine('status.sent', {
        count: MOCK_RECIPIENTS,
        date: sendDay(),
      }),
    );
    expect(toggle).not.toBeInTheDocument();
  });

  it('shows the day a scheduled post will be emailed', async () => {
    renderCard(
      mockNewsletterPostSendStatus({
        status: NEWSLETTER_SEND_STATUS.SCHEDULED,
        scheduledFor: MOCK_SEND_DATE,
      }),
    );

    const status = await statusRegion();

    expect(status).toHaveTextContent(
      newsletterLine('status.scheduled', { date: sendDay() }),
    );
  });

  it('counts the emails sent so far while sending', async () => {
    renderCard(
      mockNewsletterPostSendStatus({
        status: NEWSLETTER_SEND_STATUS.SENDING,
        sent: MOCK_SENT_COUNT,
        recipients: MOCK_RECIPIENTS,
      }),
    );

    const status = await statusRegion();

    expect(status).toHaveTextContent(
      newsletterLine('status.sending', {
        sent: MOCK_SENT_COUNT,
        recipients: MOCK_RECIPIENTS,
      }),
    );
  });

  it('says a post skipped for its plan was not emailed, and why', async () => {
    renderCard(
      mockNewsletterPostSendStatus({
        status: NEWSLETTER_SEND_STATUS.SKIPPED,
        skipReason: NEWSLETTER_SKIP_REASON.NOT_IN_PLAN,
      }),
    );

    const status = await statusRegion();

    expect(status).toHaveTextContent(
      newsletterLine('status.skipped.NOT_IN_PLAN'),
    );
  });

  it('links to Features while the newsletter that stopped the send is still off', async () => {
    renderCard(
      mockNewsletterPostSendStatus(
        {
          status: NEWSLETTER_SEND_STATUS.SKIPPED,
          skipReason: NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF,
        },
        { sendingOffCause: NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF },
      ),
    );

    const link = await screen.findByRole('link', {
      name: COPY.link.openFeatures,
    });

    expect(link).toHaveAttribute('href', adminRoutes.dashboardFeatures());
  });

  it('says when the status could not be read', async () => {
    const actions = mockPostNewsletterActions();
    vi.mocked(actions.readStatus).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    renderInContentDocumentForm(<NewsletterCard actions={actions} />, {
      document: mockPostDocument(),
    });

    const message = await screen.findByText(COPY.status.readFailed);

    expect(message).toBeVisible();
  });

  describe('Send emails', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
    });

    const offered = (
      sendNow: TNewsletterPostSendStatus['sendNow'] = SEND_OFFER,
    ) =>
      mockNewsletterPostSendStatus(
        {
          status: NEWSLETTER_SEND_STATUS.SKIPPED,
          skipReason: NEWSLETTER_SKIP_REASON.SENDING_OFF,
        },
        { sendNow },
      );

    const openDialog = async () => {
      const trigger = await screen.findByRole('button', SEND_EMAILS);
      await user.click(trigger);
      return screen.findByRole('alertdialog');
    };

    const confirmSend = async () => {
      const dialog = await openDialog();
      const confirm = within(dialog).getByRole('button', SEND_EMAILS);
      await user.click(confirm);
    };

    it('asks before sending, with Cancel focused', async () => {
      renderCard(offered());

      const dialog = await openDialog();
      const title = within(dialog).getByRole('heading', {
        name: newsletterLine('confirmTitle', { count: MOCK_CONFIRMED_COUNT }),
      });
      const cancel = within(dialog).getByRole('button', {
        name: messages.confirmDialog.cancelButton,
      });

      expect(title).toBeVisible();
      await waitFor(() => {
        expect(cancel).toHaveFocus();
      });
    });

    it('starts one send on confirming, says so and reads the status again', async () => {
      const { readStatus, sendNow } = renderCard(offered());

      await confirmSend();
      const toast = await screen.findByText(
        newsletterLine('startedToast', { count: MOCK_CONFIRMED_COUNT }),
      );

      expect(sendNow).toHaveBeenCalledOnce();
      expect(toast).toBeVisible();
      expect(readStatus).toHaveBeenCalledTimes(2);
    });

    it('says when the post cannot be sent', async () => {
      const { sendNow } = renderCard(offered());
      vi.mocked(sendNow).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: NEWSLETTER_SEND_NOW_REFUSAL.ALREADY_SENT,
      });

      await confirmSend();
      const toast = await screen.findByText(COPY.refusedToast);

      expect(toast).toBeVisible();
    });

    it('is locked with its reason over the subscriber band', async () => {
      renderCard(
        offered({
          isOffered: true,
          disabledBy: NEWSLETTER_SEND_NOW_REFUSAL.OVER_BAND,
          bandCeiling: MOCK_BAND_CEILING,
        }),
      );

      const button = await screen.findByRole('button', {
        ...SEND_EMAILS,
        description: newsletterLine('disabled.OVER_BAND', {
          bandCeiling: MOCK_BAND_CEILING,
        }),
      });

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });

    it('is not offered on an archived site', async () => {
      renderCard(offered(), MOCK_READ_ONLY_NOTICE_ID);

      await statusRegion();
      const button = screen.queryByRole('button', SEND_EMAILS);

      expect(button).not.toBeInTheDocument();
    });
  });

  it('keeps the switch from changing on an archived site', async () => {
    renderCard(mockNewsletterPostSendStatus(), MOCK_READ_ONLY_NOTICE_ID);

    const toggle = await screen.findByRole('switch', SWITCH_NAME);

    expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
  });
});
