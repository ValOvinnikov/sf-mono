import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockContentEditorViewProps } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_BEFORE_SCHEDULED_AT,
  MOCK_CONTENT_REVISION,
  MOCK_POST_TITLE,
  MOCK_SCHEDULED_AT,
  mockPostDocument,
  mockPublishContent,
  mockRevertContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { mockPostEditorViewProps } from '@platform/testing/content-editor/post-editor-view-fixtures';
import {
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView, type TPostEditorViewProps } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const {
  publish: PUBLISH,
  revert: REVERT,
  status: STATUS,
} = messages.contentEditor;
const PUBLISH_DATE = messages.postEditor.publishDate;
const CANCEL_SCHEDULE = REVERT.CANCEL_SCHEDULE;
const MOCK_PASSED_AT = new Date('2026-12-01T09:00:00.000Z');

const copyPattern = (template: string) =>
  new RegExp(
    `^${template.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+')}$`,
  );

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const datedPost = (publishedAt?: Date): TContentDocument => ({
  ...mockPostDocument(),
  ...(publishedAt && { [POST_FIELD.PUBLISHED_AT]: publishedAt.toISOString() }),
});

type TSetupOptions = {
  document?: TContentDocument;
  status?: TContentDocumentStatus;
  publishedAt?: Date;
  actions?: Partial<TPostEditorViewProps['actions']>;
};

const setup = ({
  document = datedPost(),
  status = CONTENT_DOCUMENT_STATUS.DRAFT,
  publishedAt,
  actions = {},
}: TSetupOptions = {}) =>
  renderView({
    loaded: {
      document,
      revision: MOCK_CONTENT_REVISION,
      status,
      ...(publishedAt && { publishedAt }),
    },
    actions: { ...mockContentEditorViewProps().actions, ...actions },
  });

const headerButton = (name: string) =>
  screen.getAllByRole('button', { name })[0]!;

describe(`<${PostEditorView.name}/> scheduling`, () => {
  let user: UserEvent;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: MOCK_BEFORE_SCHEDULED_AT });
    user = userEvent.setup();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('publishing a post with no publish date', () => {
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;
    let publishContent: ReturnType<typeof mockPublishContent>;

    beforeEach(async () => {
      saveDraft = mockSaveContentDraft();
      publishContent = mockPublishContent();
      setup({ actions: { saveDraft, publishContent } });
      await user.click(headerButton(PUBLISH.publishAction));
    });

    it('saves the moment of publishing as its date before it publishes', async () => {
      await waitForExpect(() => expect(publishContent).toHaveBeenCalled());

      expect(saveDraft).toHaveBeenCalledWith({
        document: expect.objectContaining({
          [POST_FIELD.PUBLISHED_AT]: MOCK_BEFORE_SCHEDULED_AT.toISOString(),
        }),
        revision: MOCK_CONTENT_REVISION,
      });
    });

    it('says it is published', async () => {
      const toast = await screen.findByText(PUBLISH.publishedToast);

      expect(toast).toBeVisible();
    });
  });

  it('suggests leaving an empty publish date for the moment of publishing', () => {
    setup();
    const [date] = screen.getAllByLabelText(
      messages.contentDocumentForm.dateLabel,
    );

    expect(date).toHaveAccessibleDescription(
      expect.stringContaining(PUBLISH_DATE.empty),
    );
  });

  describe('a post dated ahead', () => {
    beforeEach(() => {
      setup({ document: datedPost(MOCK_SCHEDULED_AT) });
    });

    it('offers Schedule and no Publish', () => {
      const schedule = headerButton(PUBLISH.scheduleAction);
      const publish = screen.queryByRole('button', {
        name: PUBLISH.publishAction,
      });

      expect(schedule).toBeInTheDocument();
      expect(publish).not.toBeInTheDocument();
    });

    it('says the date in the future is when it publishes', () => {
      const [date] = screen.getAllByLabelText(
        messages.contentDocumentForm.dateLabel,
      );

      expect(date).toHaveAccessibleDescription(
        expect.stringContaining(PUBLISH_DATE.ahead),
      );
    });

    it('says when it is scheduled for and shows the Scheduled badge', async () => {
      await user.click(headerButton(PUBLISH.scheduleAction));

      const toast = await screen.findByText(
        copyPattern(PUBLISH.scheduledToast),
      );
      const badge = screen.getByText(
        copyPattern(messages.contentEditor.scheduledOn),
      );

      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
    });

    it('goes back to Publish once "Publish now instead" moves the date to now', async () => {
      const publishNow = screen.getByRole('button', {
        name: PUBLISH_DATE.publishNow,
      });
      await user.click(publishNow);

      const publish = headerButton(PUBLISH.publishAction);

      expect(publish).toBeInTheDocument();
      expect(publishNow).not.toBeInTheDocument();
    });
  });

  describe('a post whose date has passed', () => {
    beforeEach(() => {
      setup({ document: datedPost(MOCK_PASSED_AT) });
    });

    it('offers Publish and none of the scheduling hints', () => {
      const [date] = screen.getAllByLabelText(
        messages.contentDocumentForm.dateLabel,
      );
      const publish = headerButton(PUBLISH.publishAction);
      const publishNow = screen.queryByRole('button', {
        name: PUBLISH_DATE.publishNow,
      });

      expect(publish).toBeInTheDocument();
      expect(date).not.toHaveAccessibleDescription(
        expect.stringContaining(PUBLISH_DATE.ahead),
      );
      expect(publishNow).not.toBeInTheDocument();
    });

    it('says it is published once published', async () => {
      await user.click(headerButton(PUBLISH.publishAction));

      const toast = await screen.findByText(PUBLISH.publishedToast);
      const badge = screen.getByText(STATUS.PUBLISHED);

      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
    });
  });

  it('says when a changed post’s published copy goes live', () => {
    setup({
      document: datedPost(MOCK_SCHEDULED_AT),
      status: CONTENT_DOCUMENT_STATUS.CHANGED,
      publishedAt: MOCK_SCHEDULED_AT,
    });

    const note = screen.getByText(copyPattern(PUBLISH_DATE.goesLive));

    expect(note).toBeInTheDocument();
  });

  describe('a scheduled post', () => {
    let unpublish: ReturnType<typeof mockRevertContent>;

    const chooseCancelSchedule = async () => {
      const moreActions = screen.getByRole('button', {
        name: messages.contentTrash.moreActions,
      });
      await user.click(moreActions);
      const cancelSchedule = await screen.findByRole('menuitem', {
        name: CANCEL_SCHEDULE.action,
      });
      await user.click(cancelSchedule);
      return screen.findByRole('alertdialog');
    };

    const confirmCancelSchedule = async () => {
      const dialog = await chooseCancelSchedule();
      const confirm = within(dialog).getByRole('button', {
        name: CANCEL_SCHEDULE.action,
      });
      await user.click(confirm);
    };

    beforeEach(() => {
      unpublish = mockRevertContent();
      setup({
        document: datedPost(MOCK_SCHEDULED_AT),
        status: CONTENT_DOCUMENT_STATUS.SCHEDULED,
        publishedAt: MOCK_SCHEDULED_AT,
        actions: {
          revert: {
            unpublish,
            discardChanges: mockRevertContent(),
          },
        },
      });
    });

    it('shows the Scheduled badge with its date', () => {
      const badge = screen.getByText(
        copyPattern(messages.contentEditor.scheduledOn),
      );

      expect(badge).toBeInTheDocument();
    });

    it('asks before cancelling its schedule, naming the post and the date', async () => {
      const dialog = await chooseCancelSchedule();

      expect(dialog).toHaveAccessibleName(
        CANCEL_SCHEDULE.title.replace('{title}', MOCK_POST_TITLE),
      );
      expect(dialog).toHaveAccessibleDescription(
        copyPattern(CANCEL_SCHEDULE.description),
      );
    });

    it('cancels its schedule and goes back to a draft', async () => {
      await confirmCancelSchedule();

      const toast = await screen.findByText(CANCEL_SCHEDULE.done);
      const badge = screen.getByText(STATUS.DRAFT);

      expect(unpublish).toHaveBeenCalledWith({
        revision: MOCK_CONTENT_REVISION,
      });
      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
    });

    it('says the schedule could not be cancelled when it fails', async () => {
      unpublish.mockRejectedValueOnce(new Error());
      await confirmCancelSchedule();

      const toast = await screen.findByText(CANCEL_SCHEDULE.failed);

      expect(toast).toBeVisible();
    });
  });
});
