import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import {
  mockRevertContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/action-fixtures';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_BEFORE_SCHEDULED_AT,
  MOCK_CONTENT_REVISION,
  MOCK_SCHEDULED_AT,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  formatMockPublishDate,
  formatMockScheduledOnDate,
} from '@platform/testing/content-editor/publish-date-fixtures';
import { mockPublishSetActions } from '@platform/testing/content-editor/publish-set-fixtures';
import {
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView, type TPostEditorViewProps } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator();
const { publish: PUBLISH, status: STATUS } = messages.contentEditor;
const PUBLISH_DATE = messages.postEditor.publishDate;
const CANCEL_SCHEDULE = messages.contentEditor.revert.CANCEL_SCHEDULE;
const DATE_LABEL = messages.contentDocumentForm.dateLabel;
const MOCK_PASSED_AT = new Date('2026-12-01T09:00:00.000Z');
const MOCK_FIXED_AT = new Date('2026-12-03T15:00:00.000Z');
const SCHEDULED_TOAST = t('contentEditor.publish.scheduledToast', {
  date: formatMockPublishDate(MOCK_SCHEDULED_AT),
});
const SCHEDULED_BADGE = t('contentEditor.scheduledOn', {
  date: formatMockScheduledOnDate(MOCK_SCHEDULED_AT),
});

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
    loaded: mockContentEditorDocument({
      document,
      status,
      ...(publishedAt && { publishedAt }),
    }),
    actions: mockPostEditorActions(actions),
  });

const headerButton = (name: string) =>
  screen.getAllByRole('button', { name })[0]!;

const publishDateInput = () => screen.getAllByLabelText(DATE_LABEL)[0]!;

const savedPublishDates = (
  saveDraft: ReturnType<typeof mockSaveContentDraft>,
) =>
  saveDraft.mock.calls.map(
    ([{ document }]) => document[POST_FIELD.PUBLISHED_AT],
  );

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
    let publishSet: ReturnType<typeof mockPublishSetActions>;

    beforeEach(() => {
      saveDraft = mockSaveContentDraft();
      publishSet = mockPublishSetActions();
    });

    it('saves the moment of publishing as its date before it publishes', async () => {
      setup({ actions: { saveDraft, publishSet } });

      await user.click(headerButton(PUBLISH.publishAction));
      const toast = await screen.findByText(PUBLISH.publishedToast);

      expect(toast).toBeVisible();
      expect(savedPublishDates(saveDraft)).toEqual([
        MOCK_BEFORE_SCHEDULED_AT.toISOString(),
      ]);
    });

    it('dates a publish refused and then fixed at the moment it finally publishes', async () => {
      publishSet.publish.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.INVALID,
        problems: [mockContentProblem([POST_FIELD.AUTHOR])],
      });
      setup({ actions: { saveDraft, publishSet } });

      await user.click(headerButton(PUBLISH.publishAction));
      const backToEditing = await screen.findByRole('button', {
        name: PUBLISH.backToEditing,
      });
      await user.click(backToEditing);
      vi.setSystemTime(MOCK_FIXED_AT);
      await user.click(headerButton(PUBLISH.publishAction));
      await screen.findByText(PUBLISH.publishedToast);

      expect(publishSet.publish).toHaveBeenCalledTimes(2);
      expect(savedPublishDates(saveDraft).at(-1)).toBe(
        MOCK_FIXED_AT.toISOString(),
      );
    });
  });

  it('suggests leaving an empty publish date for the moment of publishing', () => {
    setup();

    expect(publishDateInput()).toHaveAccessibleDescription(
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
      expect(publishDateInput()).toHaveAccessibleDescription(
        expect.stringContaining(PUBLISH_DATE.ahead),
      );
    });

    it('says when it is scheduled for and shows the Scheduled badge', async () => {
      await user.click(headerButton(PUBLISH.scheduleAction));

      const toast = await screen.findByText(SCHEDULED_TOAST);
      const badge = screen.getByText(SCHEDULED_BADGE);

      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
    });

    describe('choosing "Publish now instead"', () => {
      beforeEach(async () => {
        const publishNow = screen.getByRole('button', {
          name: PUBLISH_DATE.publishNow,
        });
        await user.click(publishNow);
      });

      it('offers Publish again with no scheduling hints', () => {
        const publish = headerButton(PUBLISH.publishAction);
        const publishNow = screen.queryByRole('button', {
          name: PUBLISH_DATE.publishNow,
        });

        expect(publish).toBeInTheDocument();
        expect(publishNow).not.toBeInTheDocument();
        expect(publishDateInput()).not.toHaveAccessibleDescription(
          expect.stringContaining(PUBLISH_DATE.ahead),
        );
      });

      it('puts the cursor in the publish date', async () => {
        await waitForExpect(() => expect(publishDateInput()).toHaveFocus());
      });

      it('publishes it at once', async () => {
        await user.click(headerButton(PUBLISH.publishAction));

        const toast = await screen.findByText(PUBLISH.publishedToast);

        expect(toast).toBeVisible();
      });
    });
  });

  describe('a post whose date has passed', () => {
    beforeEach(() => {
      setup({ document: datedPost(MOCK_PASSED_AT) });
    });

    it('offers Publish and none of the scheduling hints', () => {
      const publish = headerButton(PUBLISH.publishAction);
      const publishNow = screen.queryByRole('button', {
        name: PUBLISH_DATE.publishNow,
      });

      expect(publish).toBeInTheDocument();
      expect(publishDateInput()).not.toHaveAccessibleDescription(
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

    const note = screen.getByText(
      t('postEditor.publishDate.goesLive', {
        date: formatMockPublishDate(MOCK_SCHEDULED_AT),
      }),
    );

    expect(note).toBeInTheDocument();
  });

  describe('a scheduled post', () => {
    let unpublish: ReturnType<typeof mockRevertContent>;

    beforeEach(() => {
      unpublish = mockRevertContent();
      setup({
        document: datedPost(MOCK_SCHEDULED_AT),
        status: CONTENT_DOCUMENT_STATUS.SCHEDULED,
        publishedAt: MOCK_SCHEDULED_AT,
        actions: {
          revert: { unpublish, discardChanges: mockRevertContent() },
        },
      });
    });

    it('shows the Scheduled badge with its date', () => {
      const badge = screen.getByText(SCHEDULED_BADGE);

      expect(badge).toBeInTheDocument();
    });

    it('cancels its schedule from More actions', async () => {
      const moreActions = screen.getByRole('button', {
        name: messages.contentTrash.moreActions,
      });
      await user.click(moreActions);
      const cancelSchedule = await screen.findByRole('menuitem', {
        name: CANCEL_SCHEDULE.action,
      });
      await user.click(cancelSchedule);
      const dialog = await screen.findByRole('alertdialog');
      const confirm = within(dialog).getByRole('button', {
        name: CANCEL_SCHEDULE.action,
      });
      await user.click(confirm);

      const toast = await screen.findByText(CANCEL_SCHEDULE.done);

      expect(unpublish).toHaveBeenCalledWith({
        revision: MOCK_CONTENT_REVISION,
      });
      expect(toast).toBeVisible();
    });
  });
});
