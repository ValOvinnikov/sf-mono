import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { POST_FIELD } from '@platform/constants/post-editor';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import messages from '@platform/i18n/messages/en.json';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import { MOCK_SIGN_IN_EMAIL } from '@platform/testing/auth/fixtures';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { EDITOR_CONTENT_VIEWER } from '@platform/testing/content-editor/content-viewers';
import {
  MOCK_POST_ADDRESS,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockPostNewsletterSetup,
  mockUnsettledPostNewsletterSetup,
  newsletterLine,
} from '@platform/testing/content-editor/post-newsletter-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen, waitFor, within } from '@platform/testing/custom-render';
import { ARCHIVED_NOTICE_ID } from '@platform/testing/render-in-settings-form';
import type { TContentViewer } from '@platform/utils/content-permissions/content-permissions';
import { DAY_MONTH_YEAR_SHORT_UTC } from '@platform/utils/date-format-options/date-format-options';
import { formatDate } from '@platform/utils/format-date/format-date';
import { formatLocalMoment } from '@platform/utils/format-local-moment/format-local-moment';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  ACTION_OUTCOME,
  LOCALE_ISO_CODES,
  NEWSLETTER_SEND_NOW_REFUSAL,
  NEWSLETTER_SEND_STATUS,
  NEWSLETTER_SKIP_REASON,
  NEWSLETTER_TEST_SEND_REFUSAL,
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
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { NewsletterCard, type TPostNewsletterSetup } from './newsletter-card';

const COPY = messages.postNewsletter;
const SWITCH_NAME = {
  name: messages.contentModel.page_post.fields.sendToSubscribers.label,
};
const SEND_EMAILS = { name: COPY.sendEmails };
const SEND_TEST = { name: COPY.test.send };
const MOCK_SENT_COUNT = MOCK_RECIPIENTS - 1;
const MOCK_SEND_OFFER = {
  isOffered: true,
  emailsLeft: MOCK_EMAILS_LEFT,
} as const;

type TRenderCardOptions = {
  readOnlyNoticeId?: string;
  document?: TContentDocument;
  saveDraft?: TSaveContentDraft;
  setup?: Partial<TPostNewsletterSetup>;
  viewer?: TContentViewer;
};

const renderCard = (
  status: TNewsletterPostSendStatus = mockNewsletterPostSendStatus(),
  {
    readOnlyNoticeId,
    document = mockPostDocument(),
    saveDraft,
    setup: overrides,
    viewer = { canManage: true },
  }: TRenderCardOptions = {},
): TPostNewsletterSetup => {
  const setup = mockPostNewsletterSetup(status, overrides);
  renderInContentDocumentForm(
    <ContentViewerProvider value={viewer}>
      <NewsletterCard setup={setup} />
    </ContentViewerProvider>,
    {
      document,
      readOnlyNoticeId,
      saveDraft,
    },
  );
  return setup;
};

const statusRegion = async () => {
  const card = screen.getByRole('region', { name: COPY.title });
  await waitFor(() => {
    const [status] = within(card).getAllByRole('status');
    expect(status).not.toHaveTextContent(COPY.status.checking);
  });
  const [status] = within(card).getAllByRole('status');
  return status ?? card;
};

const sendDay = () => formatDate(new Date(MOCK_SEND_DATE), LOCALE_ISO_CODES.EN);

describe(`<${NewsletterCard.name}/>`, () => {
  it.each([MOCK_CONFIRMED_COUNT, 0])(
    'describes the switch with %i confirmed subscribers',
    async (confirmedCount) => {
      renderCard(mockNewsletterPostSendStatus(undefined, { confirmedCount }));

      const toggle = await screen.findByRole('switch', {
        ...SWITCH_NAME,
        description: newsletterLine('switchDescription', {
          count: confirmedCount,
        }),
      });

      expect(toggle).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
    },
  );

  describe('on a plan without Newsletter', () => {
    let toggle: HTMLElement;

    beforeEach(async () => {
      renderCard(
        mockNewsletterPostSendStatus(undefined, {
          sendingOffCause: NEWSLETTER_SKIP_REASON.NOT_IN_PLAN,
        }),
        {
          document: mockPostDocument({
            [POST_FIELD.SEND_TO_SUBSCRIBERS]: true,
          }),
          setup: { isNewsletterInPlan: false },
        },
      );
      await statusRegion();
      toggle = screen.getByRole('switch', SWITCH_NAME);
    });

    it('locks the switch behind Growth', () => {
      const badge = screen.getByText(messages.growthBadge.label);
      const plans = screen.getByRole('link', { name: COPY.seePlans });

      expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(badge).toBeVisible();
      expect(plans).toHaveAttribute('href', adminRoutes.dashboardUpgrade());
    });

    it('shows the switch off, since nothing is emailed', () => {
      expect(toggle).not.toBeChecked();
    });

    it('says why once, for the switch and the test send alike', () => {
      const reason = screen.getByText(COPY.lock.NOT_IN_PLAN);
      const sendTest = screen.getByRole('button', SEND_TEST);

      expect(reason).toBeVisible();
      expect(sendTest).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });
  });

  it.each([
    NEWSLETTER_SKIP_REASON.SENDING_OFF,
    NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF,
    NEWSLETTER_SKIP_REASON.SITE_INACTIVE,
  ])('locks the switch with its cause while %s', async (sendingOffCause) => {
    renderCard(mockNewsletterPostSendStatus(undefined, { sendingOffCause }));

    const toggle = await screen.findByRole('switch', SWITCH_NAME);
    const reason = screen.getByText(COPY.lock[sendingOffCause]);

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

  it.each([
    {
      when: 'before any email went out',
      recipients: undefined,
      line: newsletterLine('status.failedBeforeAny'),
    },
    {
      when: 'part-way',
      recipients: MOCK_RECIPIENTS,
      line: newsletterLine('status.failedPartWay', {
        sent: MOCK_SENT_COUNT,
        recipients: MOCK_RECIPIENTS,
      }),
    },
  ])('says when sending failed $when', async ({ recipients, line }) => {
    renderCard(
      mockNewsletterPostSendStatus({
        status: NEWSLETTER_SEND_STATUS.FAILED,
        sent: MOCK_SENT_COUNT,
        recipients,
      }),
    );

    const status = await statusRegion();

    expect(status).toHaveTextContent(line);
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

  it('gives an editor no link to Features while the newsletter is off', async () => {
    renderCard(
      mockNewsletterPostSendStatus(
        {
          status: NEWSLETTER_SEND_STATUS.SKIPPED,
          skipReason: NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF,
        },
        { sendingOffCause: NEWSLETTER_SKIP_REASON.NEWSLETTER_OFF },
      ),
      { viewer: EDITOR_CONTENT_VIEWER },
    );
    await statusRegion();

    const link = screen.queryByRole('link', { name: COPY.link.openFeatures });

    expect(link).not.toBeInTheDocument();
  });

  it('says when the status could not be read', async () => {
    const actions = mockPostNewsletterSetup();
    vi.mocked(actions.readStatus).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    renderInContentDocumentForm(<NewsletterCard setup={actions} />, {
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
      sendNow: TNewsletterPostSendStatus['sendNow'] = MOCK_SEND_OFFER,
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

    it.each([
      {
        over: 'the subscriber band',
        sendNow: {
          isOffered: true,
          disabledBy: NEWSLETTER_SEND_NOW_REFUSAL.OVER_BAND,
          bandCeiling: MOCK_BAND_CEILING,
        },
        reason: newsletterLine('disabled.OVER_BAND', {
          bandCeiling: MOCK_BAND_CEILING,
        }),
      },
      {
        over: "the month's emails",
        sendNow: {
          isOffered: true,
          disabledBy: NEWSLETTER_SEND_NOW_REFUSAL.OVER_MONTH,
          emailsNeeded: MOCK_RECIPIENTS,
          emailsLeft: MOCK_EMAILS_LEFT,
          resetsAt: MOCK_SEND_DATE,
        },
        reason: newsletterLine('disabled.OVER_MONTH', {
          emailsNeeded: MOCK_RECIPIENTS,
          emailsLeft: MOCK_EMAILS_LEFT,
          date: new Intl.DateTimeFormat(
            LOCALE_ISO_CODES.EN,
            DAY_MONTH_YEAR_SHORT_UTC,
          ).format(new Date(MOCK_SEND_DATE)),
        }),
      },
    ] as const)(
      'is locked with its reason over $over',
      async ({ sendNow, reason }) => {
        renderCard(offered(sendNow));

        const button = await screen.findByRole('button', {
          ...SEND_EMAILS,
          description: reason,
        });

        expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      },
    );

    it('is not offered on an archived site', async () => {
      renderCard(offered(), { readOnlyNoticeId: ARCHIVED_NOTICE_ID });

      await statusRegion();
      const button = screen.queryByRole('button', SEND_EMAILS);

      expect(button).not.toBeInTheDocument();
    });
  });

  describe('Send a test to me', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
    });

    const ADDRESSED = {
      document: mockPostDocument({ [POST_FIELD.SLUG]: MOCK_POST_ADDRESS }),
    };

    it('saves a pending edit, then emails the test and says where it went', async () => {
      const saveDraft = mockSaveContentDraft();
      const { sendTest } = renderCard(undefined, { ...ADDRESSED, saveDraft });

      const toggle = await screen.findByRole('switch', SWITCH_NAME);
      await user.click(toggle);
      const button = screen.getByRole('button', SEND_TEST);
      await user.click(button);
      const toast = await screen.findByText(
        newsletterLine('test.sentToast', { email: MOCK_SIGN_IN_EMAIL }),
      );

      expect(toast).toBeVisible();
      expect(saveDraft).toHaveBeenCalledWith(
        expect.objectContaining({
          document: expect.objectContaining({
            [POST_FIELD.SEND_TO_SUBSCRIBERS]: false,
          }),
        }),
      );
      expect(vi.mocked(saveDraft).mock.invocationCallOrder[0]).toBeLessThan(
        vi.mocked(sendTest).mock.invocationCallOrder[0] ?? 0,
      );
    });

    it.each([
      {
        refusal: 'the most tests',
        result: {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: NEWSLETTER_TEST_SEND_REFUSAL.RATE_LIMITED,
          retryAt: MOCK_SEND_DATE,
        },
        message: () =>
          newsletterLine('test.rateLimitedToast', {
            time: formatLocalMoment(
              new Date(MOCK_SEND_DATE),
              new Date(),
              LOCALE_ISO_CODES.EN,
            ).text,
          }),
      },
      {
        refusal: 'a failed send',
        result: {
          outcome: ACTION_OUTCOME.REFUSED,
          reason: NEWSLETTER_TEST_SEND_REFUSAL.SEND_FAILED,
        },
        message: () => COPY.test.failedToast,
      },
    ] as const)(
      'says what happened after $refusal',
      async ({ result, message }) => {
        const { sendTest } = renderCard(undefined, ADDRESSED);
        vi.mocked(sendTest).mockResolvedValueOnce(result);

        const button = await screen.findByRole('button', SEND_TEST);
        await user.click(button);
        const toast = await screen.findByText(message());

        expect(toast).toBeVisible();
      },
    );

    it('is locked until the post has an address', async () => {
      const { sendTest } = renderCard(mockNewsletterPostSendStatus());

      const button = await screen.findByRole('button', {
        ...SEND_TEST,
        description: COPY.test.needsTitleAndAddress,
      });
      await user.click(button);

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(sendTest).not.toHaveBeenCalled();
    });

    it('is locked behind Growth on a plan without Newsletter, before the status is read', async () => {
      renderCard(undefined, {
        ...ADDRESSED,
        setup: {
          readStatus: mockUnsettledPostNewsletterSetup().readStatus,
          isNewsletterInPlan: false,
        },
      });

      const button = await screen.findByRole('button', {
        ...SEND_TEST,
        description: COPY.lock.NOT_IN_PLAN,
      });

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });

    it('is hidden on an archived site', async () => {
      renderCard(mockNewsletterPostSendStatus(), {
        readOnlyNoticeId: ARCHIVED_NOTICE_ID,
      });

      await statusRegion();
      const button = screen.queryByRole('button', SEND_TEST);

      expect(button).not.toBeInTheDocument();
    });
  });

  it('keeps the switch from changing on an archived site', async () => {
    renderCard(mockNewsletterPostSendStatus(), {
      readOnlyNoticeId: ARCHIVED_NOTICE_ID,
    });

    const toggle = await screen.findByRole('switch', SWITCH_NAME);

    expect(toggle).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
  });
});
