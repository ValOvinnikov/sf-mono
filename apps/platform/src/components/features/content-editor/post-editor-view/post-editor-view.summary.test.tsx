import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import {
  POST_PUBLICATION,
  POST_SUMMARY_POLL,
  POST_SUMMARY_REFUSAL,
} from '@platform/constants/post-summary';
import messages from '@platform/i18n/messages/en.json';
import {
  mockChangedElsewhere,
  mockContentEditorDocument,
  mockContentEditorViewProps,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockPostEditorViewProps } from '@platform/testing/content-editor/post-editor-view-fixtures';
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
import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import {
  CONTENT_RULE,
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPostSummary } from '@shinefold/config/types';
import { utcNextMonthStart } from '@shinefold/utils/date';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('postEditor.summary');
const SAVED_TOAST = t('dialog.saved');
const TITLE = t('title');
const NOT_PUBLISHED_BADGE = t('notPublished');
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
const tWrite = makeEnTranslator('postEditor.summary.write');
const tAssist = makeEnTranslator('postEditor.aiAssist');
const WRITE_AGAIN = tWrite('again');
const WRITE_ONE = tWrite('one');
const NOT_LIVE_REASON = tWrite('locked.notLive');
const MOCK_REWRITTEN = mockPostSummaryRead({
  ...MOCK_TO_REVIEW,
  allowance: {
    ...MOCK_SUMMARY_ALLOWANCE,
    left: MOCK_SUMMARY_ALLOWANCE.left - 1,
  },
});
const MOCK_LIVE_EMPTY = mockPostSummaryRead({
  publication: POST_PUBLICATION.LIVE,
});
const MOCK_ALLOWANCE_USED = {
  ...MOCK_SUMMARY_ALLOWANCE,
  left: 0,
};
const ALLOWANCE_USED_REASON = tWrite('locked.allowanceUsed', {
  total: MOCK_ALLOWANCE_USED.total,
  date: new Intl.DateTimeFormat(LOCALE_ISO_CODES.EN, DAY_MONTH_LONG_UTC).format(
    utcNextMonthStart(new Date()),
  ),
});

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

const setup = (
  summary = mockPostSummarySetup(),
  status: TContentDocumentStatus = CONTENT_DOCUMENT_STATUS.DRAFT,
  overrides: Parameters<typeof renderView>[0] = {},
) =>
  renderView({
    loaded: mockContentEditorDocument({ document: mockPostDocument(), status }),
    post: { ...mockPostEditorViewProps().post, summary },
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

const openWriteAgain = async (user: UserEvent) => {
  await user.click(cardButton(WRITE_AGAIN));
  return screen.findByRole('alertdialog', { name: tWrite('confirmTitle') });
};

const confirmWriteAgain = async (user: UserEvent, confirm: HTMLElement) => {
  const writeAgain = within(confirm).getByRole('button', { name: WRITE_AGAIN });
  await user.click(writeAgain);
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

    expect(card).toHaveTextContent(tAssist('count', MOCK_SUMMARY_ALLOWANCE));
  });

  it('marks a written summary not published and offers Review', () => {
    setup(mockPostSummarySetup(MOCK_TO_REVIEW));
    const card = summaryCard();
    const review = cardButton(t('review'));

    expect(card).toHaveTextContent(NOT_PUBLISHED_BADGE);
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
    const summary = mockPostSummarySetup(MOCK_LIVE_EMPTY);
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
      summary.read.mockResolvedValue(MOCK_LIVE_EMPTY);
      setup(summary, CONTENT_DOCUMENT_STATUS.DRAFT);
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

      it('shows it as not published', async () => {
        await waitFor(() => {
          expect(summaryCard()).toHaveTextContent(NOT_PUBLISHED_BADGE);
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
      const { actions } = mockContentEditorViewProps();
      let dialog: HTMLElement;

      beforeEach(async () => {
        summary.save.mockClear();
        vi.mocked(actions.saveDraft).mockClear();
        setup(summary, CONTENT_DOCUMENT_STATUS.PUBLISHED, { actions });
        dialog = await openDialog(user, EDIT);
      });

      describe('once the summary is saved', () => {
        let saved: HTMLElement;

        beforeEach(async () => {
          await pressSave(user, dialog);
          saved = await screen.findByText(SAVED_TOAST);
        });

        it('says so and turns the post Changed', () => {
          const changed = screen.getByText(
            messages.contentEditor.status.CHANGED,
          );

          expect(summary.save).toHaveBeenCalledExactlyOnceWith({
            summary: MOCK_SUMMARY,
            revision: MOCK_CONTENT_REVISION,
          });
          expect(saved).toBeVisible();
          expect(changed).toBeInTheDocument();
        });

        it('publishes from the revision the summary was saved at, with no conflict', async () => {
          const [publish] = screen.getAllByRole('button', {
            name: PUBLISH_ACTION,
          });

          await user.click(publish!);

          await screen.findByText(
            messages.contentEditor.publish.publishedToast,
          );
          const conflict = screen.queryByRole('alertdialog');

          expect(actions.saveDraft).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ revision: MOCK_NEXT_CONTENT_REVISION }),
          );
          expect(conflict).not.toBeInTheDocument();
        });
      });

      it('says a summary could not be saved', async () => {
        summary.save.mockResolvedValueOnce(
          toOutcome(ACTION_OUTCOME.SERVER_ERROR),
        );

        await pressSave(user, dialog);
        const failed = await within(dialog).findByText(t('dialog.saveFailed'));

        expect(failed).toBeVisible();
      });

      it('asks what to keep when someone else saved the post first', async () => {
        summary.save.mockResolvedValueOnce(mockChangedElsewhere());

        await pressSave(user, dialog);

        const changed = await screen.findByRole('alertdialog');
        expect(changed).toHaveTextContent(
          messages.contentEditor.changedElsewhere.description,
        );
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

  describe('writing the summary again', () => {
    describe('on a published post with a summary', () => {
      let summary: ReturnType<typeof mockPostSummarySetup>;

      beforeEach(() => {
        summary = mockPostSummarySetup(MOCK_WRITTEN);
        summary.read.mockResolvedValue(MOCK_REWRITTEN);
        setup(summary, CONTENT_DOCUMENT_STATUS.PUBLISHED);
      });

      it('asks first, saying it uses one of what is left this month', async () => {
        const confirm = await openWriteAgain(user);

        expect(confirm).toHaveAccessibleDescription(
          tWrite('confirmBody', { left: MOCK_SUMMARY_ALLOWANCE.left }),
        );
      });

      it('once confirmed, replaces the summary and shows it as not published', async () => {
        await confirmWriteAgain(user, await openWriteAgain(user));
        const written = await screen.findByText(tWrite('written'));
        const card = summaryCard();

        expect(summary.writeAgain).toHaveBeenCalledOnce();
        expect(written).toBeVisible();
        expect(card).toHaveTextContent(NOT_PUBLISHED_BADGE);
        expect(card).toHaveTextContent(
          tAssist('count', MOCK_REWRITTEN.allowance),
        );
      });

      it.each([
        {
          case: 'could not be written',
          result: toOutcome(ACTION_OUTCOME.SERVER_ERROR),
          message: tWrite('failed'),
        },
        {
          case: 'was refused for the allowance',
          result: refusedOutcome(POST_SUMMARY_REFUSAL.ALLOWANCE_USED),
          message: ALLOWANCE_USED_REASON,
        },
        {
          case: 'was refused for a post no longer live',
          result: refusedOutcome(POST_SUMMARY_REFUSAL.NOT_LIVE),
          message: NOT_LIVE_REASON,
        },
      ])(
        'says why when a summary $case and keeps the one there',
        async ({ result, message }) => {
          summary.read.mockResolvedValue(MOCK_WRITTEN);
          summary.writeAgain.mockResolvedValueOnce(result);

          await confirmWriteAgain(user, await openWriteAgain(user));
          const said = await screen.findByText(message);

          expect(said).toBeVisible();
          expect(summaryCard()).toHaveTextContent(
            t('wordCount', { count: MOCK_WORD_COUNT }),
          );
        },
      );
    });

    it('writes one for a live post with none without asking', async () => {
      const summary = mockPostSummarySetup(MOCK_LIVE_EMPTY);
      summary.read.mockResolvedValue(MOCK_REWRITTEN);
      setup(summary);
      const writeOne = cardButton(WRITE_ONE);

      await user.click(writeOne);

      await waitFor(() => {
        expect(summaryCard()).toHaveTextContent(NOT_PUBLISHED_BADGE);
      });
      const confirm = screen.queryByRole('alertdialog');

      expect(summary.writeAgain).toHaveBeenCalledOnce();
      expect(confirm).not.toBeInTheDocument();
    });

    it('offers nothing to write before a post without a summary goes live', () => {
      setup();
      const writeOne = within(summaryCard()).queryByRole('button', {
        name: WRITE_ONE,
      });

      expect(writeOne).not.toBeInTheDocument();
    });

    it.each([
      {
        case: 'Write again on an unpublished post',
        read: { ...MOCK_WRITTEN, publication: POST_PUBLICATION.UNPUBLISHED },
        action: WRITE_AGAIN,
        reason: NOT_LIVE_REASON,
      },
      {
        case: 'Write again on a scheduled post',
        read: { ...MOCK_WRITTEN, publication: POST_PUBLICATION.SCHEDULED },
        action: WRITE_AGAIN,
        reason: NOT_LIVE_REASON,
      },
      {
        case: 'the button once the month’s allowance is used',
        read: { ...MOCK_LIVE_EMPTY, allowance: MOCK_ALLOWANCE_USED },
        action: WRITE_ONE,
        reason: ALLOWANCE_USED_REASON,
      },
    ])('locks $case and says why', async ({ read, action, reason }) => {
      const summary = mockPostSummarySetup(read);
      setup(summary);
      const button = cardButton(action);

      await user.click(button);

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      expect(button).toHaveAccessibleDescription(reason);
      expect(summary.writeAgain).not.toHaveBeenCalled();
    });
  });
  describe('with AI assistance off', () => {
    it('offers Edit, and neither Write again nor the count, for a written summary', () => {
      setup(mockPostSummarySetup({ ...MOCK_TO_REVIEW, isAiOff: true }));
      const card = summaryCard();
      const edit = cardButton(EDIT);
      const writeAgain = within(card).queryByRole('button', {
        name: WRITE_AGAIN,
      });

      expect(edit).toBeVisible();
      expect(writeAgain).not.toBeInTheDocument();
      expect(card).not.toHaveTextContent(NOT_PUBLISHED_BADGE);
      expect(card).not.toHaveTextContent(
        tAssist('count', MOCK_SUMMARY_ALLOWANCE),
      );
    });

    it('promises no summary before the first publish', () => {
      setup(
        mockPostSummarySetup(
          mockPostSummaryRead({
            publication: POST_PUBLICATION.UNPUBLISHED,
            isAiOff: true,
          }),
        ),
      );
      const card = summaryCard();

      expect(card).toHaveTextContent(NO_SUMMARY_NOTE);
      expect(card).not.toHaveTextContent(FIRST_PUBLISH_NOTE);
    });

    it('waits for no summary after the first publish', async () => {
      const summary = mockPostSummarySetup(
        mockPostSummaryRead({ isAiOff: true }),
      );
      summary.read.mockResolvedValue({ ...MOCK_LIVE_EMPTY, isAiOff: true });
      setup(summary, CONTENT_DOCUMENT_STATUS.DRAFT);
      const [publish] = screen.getAllByRole('button', { name: PUBLISH_ACTION });

      await user.click(publish!);

      await waitFor(() => {
        expect(summary.read).toHaveBeenCalled();
      });
      const writing = screen.queryByRole('status', { name: WRITING });

      expect(writing).not.toBeInTheDocument();
    });
  });
});
