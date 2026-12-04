import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import {
  POST_PUBLICATION,
  POST_SUMMARY_POLL,
} from '@platform/constants/post-summary';
import messages from '@platform/i18n/messages/en.json';
import { mockPublishContent } from '@platform/testing/content-editor/action-fixtures';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockUnsettledPostNewsletterActions } from '@platform/testing/content-editor/post-newsletter-fixtures';
import {
  MOCK_SUMMARY_ALLOWANCE,
  mockPostSummaryRead,
  mockPostSummarySetup,
  mockSummaryOverBlockLimit,
  mockSummaryOverWordLimit,
} from '@platform/testing/content-editor/post-summary-fixtures';
import {
  act,
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { MOCK_ARCHIVED_AT } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  CONTENT_RULE,
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPostSummary } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('postEditor.summary');
const TITLE = t('title');
const TO_REVIEW_BADGE = t('toReview');
const SAVE = t('dialog.save');
const EDIT = t('edit');
const WRITING = t('writing');
const NO_SUMMARY_NOTE = t('notes.NO_SUMMARY');
const FIRST_PUBLISH_NOTE = t('notes.BEFORE_FIRST_PUBLISH');
const PUBLISH_ACTION = messages.contentEditor.publish.publishAction;
const UNPUBLISH_NAME = { name: messages.contentEditor.revert.UNPUBLISH.action };
const MOCK_WORD_COUNT = 12;
const MOCK_SUMMARY = [
  mockTextBlock({ text: createMockFaker(85002).lorem.words(MOCK_WORD_COUNT) }),
] as TPostSummary;
const tProblem = makeEnTranslator(
  'contentModel.postTakeaways.fields.summary.problems',
);
const MOCK_WRITTEN = mockPostSummaryRead({
  summary: MOCK_SUMMARY,
  wordCount: MOCK_WORD_COUNT,
  publication: POST_PUBLICATION.LIVE,
});
const MOCK_TO_REVIEW = { ...MOCK_WRITTEN, isToReview: true };

const renderView = customRender(PostEditorView, {
  ...mockContentEditorViewProps(),
  summary: mockPostSummarySetup(),
  newsletter: mockUnsettledPostNewsletterActions(),
});

const setup = (
  summary = mockPostSummarySetup(),
  status: TContentDocumentStatus = CONTENT_DOCUMENT_STATUS.DRAFT,
  overrides: Parameters<typeof renderView>[0] = {},
) =>
  renderView({
    loaded: mockContentEditorDocument({ document: mockPostDocument(), status }),
    summary,
    ...overrides,
  });

const summaryCard = () => screen.getByRole('region', { name: TITLE });

const cardButton = (name: string) =>
  within(summaryCard()).getByRole('button', { name });

const openDialog = async (user: UserEvent, action: string) => {
  const trigger = cardButton(action);
  await user.click(trigger);
  const dialog = await screen.findByRole('dialog', { name: TITLE });
  await within(dialog).findByRole('textbox', { name: TITLE });
  return dialog;
};

const pressSave = async (user: UserEvent, dialog: HTMLElement) => {
  const save = within(dialog).getByRole('button', { name: SAVE });
  await user.click(save);
};

describe(`<${PostEditorView.name}/> summary`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  it.each([
    {
      case: 'a post never published',
      publication: POST_PUBLICATION.UNPUBLISHED,
      note: FIRST_PUBLISH_NOTE,
    },
    {
      case: 'a post scheduled ahead',
      publication: POST_PUBLICATION.SCHEDULED,
      note: t('notes.WAITING_TO_GO_LIVE'),
    },
    {
      case: 'a live post with no summary',
      publication: POST_PUBLICATION.LIVE,
      note: NO_SUMMARY_NOTE,
    },
  ])(
    'tells $case when its summary comes and offers to write it',
    ({ publication, note }) => {
      setup(mockPostSummarySetup(mockPostSummaryRead({ publication })));
      const card = summaryCard();
      const write = cardButton(t('writeYourself'));

      expect(card).toHaveTextContent(note);
      expect(write).toBeVisible();
    },
  );

  it('shows how many summaries are left this month', () => {
    setup();
    const card = summaryCard();

    expect(card).toHaveTextContent(t('allowance', MOCK_SUMMARY_ALLOWANCE));
  });

  it('marks a written summary to review and offers Review', () => {
    setup(mockPostSummarySetup(MOCK_TO_REVIEW));
    const card = summaryCard();
    const review = cardButton(t('review'));

    expect(card).toHaveTextContent(TO_REVIEW_BADGE);
    expect(card).toHaveTextContent(t('notes.TO_REVIEW'));
    expect(review).toBeVisible();
  });

  it('counts the words of a reviewed summary and offers Edit', () => {
    setup(mockPostSummarySetup(MOCK_WRITTEN));
    const card = summaryCard();
    const edit = cardButton(EDIT);

    expect(card).toHaveTextContent(t('wordCount', { count: MOCK_WORD_COUNT }));
    expect(edit).toBeVisible();
  });

  it('shows the word count and no buttons on an archived site', () => {
    setup(
      mockPostSummarySetup(MOCK_TO_REVIEW),
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
      {
        archivedAt: MOCK_ARCHIVED_AT,
      },
    );
    const card = summaryCard();
    const buttons = within(card).queryAllByRole('button');

    expect(card).toHaveTextContent(t('wordCount', { count: MOCK_WORD_COUNT }));
    expect(buttons).toEqual([]);
  });

  it('reads the summary again after the post is unpublished', async () => {
    const summary = mockPostSummarySetup(
      mockPostSummaryRead({ publication: POST_PUBLICATION.LIVE }),
    );
    summary.read.mockResolvedValue(mockPostSummaryRead());
    setup(summary, CONTENT_DOCUMENT_STATUS.PUBLISHED);
    const moreActions = screen.getByRole('button', {
      name: messages.contentTrash.moreActions,
    });
    await user.click(moreActions);
    const unpublishItem = await screen.findByRole('menuitem', UNPUBLISH_NAME);
    await user.click(unpublishItem);
    const confirmDialog = await screen.findByRole('alertdialog');
    const confirmButton = within(confirmDialog).getByRole(
      'button',
      UNPUBLISH_NAME,
    );
    await user.click(confirmButton);

    await waitFor(() => {
      expect(summaryCard()).toHaveTextContent(FIRST_PUBLISH_NOTE);
    });
  });

  describe('after the first publish of a live post', () => {
    const summary = mockPostSummarySetup();

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      summary.read.mockReset();
      summary.read.mockResolvedValue(
        mockPostSummaryRead({ publication: POST_PUBLICATION.LIVE }),
      );
      const publishContent = mockPublishContent();
      publishContent.mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
        revision: MOCK_CONTENT_REVISION,
      });
      setup(summary, CONTENT_DOCUMENT_STATUS.DRAFT, {
        actions: { ...mockContentEditorViewProps().actions, publishContent },
      });
      const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });
      await user.click(publish!);
      await screen.findByRole('status', { name: WRITING });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    describe('once the summary is written', () => {
      beforeEach(async () => {
        summary.read.mockResolvedValue(MOCK_TO_REVIEW);
        await act(() =>
          vi.advanceTimersByTimeAsync(POST_SUMMARY_POLL.intervalMs),
        );
      });

      it('shows it to review', async () => {
        await waitFor(() => {
          expect(summaryCard()).toHaveTextContent(TO_REVIEW_BADGE);
        });
      });

      it('offers to publish it', async () => {
        const [publish] = await screen.findAllByRole('button', {
          name: PUBLISH_ACTION,
        });

        expect(publish).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      });
    });

    it('stops waiting for a summary after a minute', async () => {
      await act(() =>
        vi.advanceTimersByTimeAsync(
          POST_SUMMARY_POLL.intervalMs * POST_SUMMARY_POLL.maxTicks,
        ),
      );

      await waitFor(() => {
        expect(summaryCard()).toHaveTextContent(NO_SUMMARY_NOTE);
      });
      expect(summary.read).toHaveBeenCalledTimes(
        POST_SUMMARY_POLL.maxTicks + 1,
      );
    });
  });

  describe('the summary dialog', () => {
    it('opens on the stored summary with its word count', async () => {
      const summary = mockPostSummarySetup(MOCK_TO_REVIEW);
      setup(summary);

      const dialog = await openDialog(user, t('review'));

      expect(summary.read).toHaveBeenCalledOnce();
      expect(dialog).toHaveAccessibleDescription(
        t('dialog.wordCount', {
          count: MOCK_WORD_COUNT,
          max: POST_SUMMARY_MAX_WORDS,
        }),
      );
    });

    describe('on a published post', () => {
      const summary = mockPostSummarySetup(MOCK_WRITTEN);
      let dialog: HTMLElement;

      beforeEach(async () => {
        summary.save.mockClear();
        setup(summary, CONTENT_DOCUMENT_STATUS.PUBLISHED);
        dialog = await openDialog(user, EDIT);
      });

      it('saves the summary and turns the post Changed', async () => {
        await pressSave(user, dialog);
        const saved = await screen.findByText(t('dialog.saved'));
        const changed = screen.getByText(messages.contentEditor.status.CHANGED);

        expect(summary.save).toHaveBeenCalledExactlyOnceWith({
          summary: MOCK_SUMMARY,
        });
        expect(saved).toBeVisible();
        expect(changed).toBeInTheDocument();
      });

      it('says a summary could not be saved', async () => {
        summary.save.mockResolvedValueOnce(
          toOutcome(ACTION_OUTCOME.SERVER_ERROR),
        );

        await pressSave(user, dialog);
        const failed = await within(dialog).findByText(t('dialog.saveFailed'));

        expect(failed).toBeVisible();
      });
    });

    it.each([
      {
        case: 'too many words',
        stored: mockSummaryOverWordLimit(),
        problem: tProblem(CONTENT_RULE.MAX_WORDS, {
          limit: POST_SUMMARY_MAX_WORDS,
        }),
      },
      {
        case: 'too many paragraphs',
        stored: mockSummaryOverBlockLimit(),
        problem: tProblem(CONTENT_RULE.MAX, { limit: POST_SUMMARY_MAX_BLOCKS }),
      },
    ])('refuses to save $case and says why', async ({ stored, problem }) => {
      const summary = mockPostSummarySetup({
        ...MOCK_WRITTEN,
        summary: stored,
      });
      setup(summary);

      const dialog = await openDialog(user, EDIT);
      const message = within(dialog).getByText(problem);
      await pressSave(user, dialog);

      expect(message).toBeVisible();
      expect(summary.save).not.toHaveBeenCalled();
    });
  });
});
