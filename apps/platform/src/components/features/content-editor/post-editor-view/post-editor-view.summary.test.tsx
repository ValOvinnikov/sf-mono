import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import {
  POST_PUBLICATION,
  POST_SUMMARY_POLL,
} from '@platform/constants/post-summary';
import messages from '@platform/i18n/messages/en.json';
import { mockContentEditorViewProps } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  mockPostDocument,
  mockPublishContent,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_SUMMARY_ALLOWANCE,
  mockPostSummaryRead,
  mockPostSummarySetup,
} from '@platform/testing/content-editor/post-summary-fixtures';
import {
  act,
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { createMockFaker } from '@platform/testing/mock-faker';
import { mockTextBlock } from '@platform/testing/portable-text-editor/fixtures';
import { MOCK_ARCHIVED_AT } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config/constants';
import type { TPostSummary } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { times } from 'remeda';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('postEditor.summary');
const TITLE = t('title');
const TO_REVIEW_BADGE = t('toReview');
const SAVE = t('dialog.save');
const EDIT = t('edit');
const WRITING = t('writing');
const NO_SUMMARY_NOTE = t('notes.NO_SUMMARY');
const PUBLISH_ACTION = messages.contentEditor.publish.publishAction;
const MOCK_WORD_COUNT = 12;
const SUMMARY = [
  mockTextBlock({ text: createMockFaker(85002).lorem.words(MOCK_WORD_COUNT) }),
] as TPostSummary;
const LONG_SUMMARY = [
  mockTextBlock({
    text: times(POST_SUMMARY_MAX_WORDS + 1, () => TITLE).join(' '),
  }),
] as TPostSummary;
const WRITTEN = mockPostSummaryRead({
  summary: SUMMARY,
  wordCount: MOCK_WORD_COUNT,
  publication: POST_PUBLICATION.LIVE,
});
const TO_REVIEW = { ...WRITTEN, isToReview: true };

const renderView = customRender(PostEditorView, {
  ...mockContentEditorViewProps(),
  summary: mockPostSummarySetup(),
});

const setup = (
  summary = mockPostSummarySetup(),
  status: TContentDocumentStatus = CONTENT_DOCUMENT_STATUS.DRAFT,
  overrides: Parameters<typeof renderView>[0] = {},
) =>
  renderView({
    loaded: {
      document: mockPostDocument(),
      revision: MOCK_CONTENT_REVISION,
      status,
    },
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
      note: t('notes.BEFORE_FIRST_PUBLISH'),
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
    setup(mockPostSummarySetup(TO_REVIEW));
    const card = summaryCard();
    const review = cardButton(t('review'));

    expect(card).toHaveTextContent(TO_REVIEW_BADGE);
    expect(card).toHaveTextContent(t('notes.TO_REVIEW'));
    expect(review).toBeVisible();
  });

  it('counts the words of a reviewed summary and offers Edit', () => {
    setup(mockPostSummarySetup(WRITTEN));
    const card = summaryCard();
    const edit = cardButton(EDIT);

    expect(card).toHaveTextContent(t('wordCount', { count: MOCK_WORD_COUNT }));
    expect(edit).toBeVisible();
  });

  it('shows the word count and no buttons on an archived site', () => {
    setup(mockPostSummarySetup(TO_REVIEW), CONTENT_DOCUMENT_STATUS.PUBLISHED, {
      archivedAt: MOCK_ARCHIVED_AT,
    });
    const card = summaryCard();
    const buttons = within(card).queryAllByRole('button');

    expect(card).toHaveTextContent(t('wordCount', { count: MOCK_WORD_COUNT }));
    expect(buttons).toEqual([]);
  });

  describe('after the first publish of a live post', () => {
    const summary = mockPostSummarySetup();

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      summary.read.mockReset();
      summary.read
        .mockResolvedValueOnce(
          mockPostSummaryRead({ publication: POST_PUBLICATION.LIVE }),
        )
        .mockResolvedValue(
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

    it('shows the summary to review once it is written', async () => {
      summary.read.mockResolvedValue(TO_REVIEW);

      await act(() =>
        vi.advanceTimersByTimeAsync(POST_SUMMARY_POLL.intervalMs),
      );

      await waitFor(() => {
        expect(summaryCard()).toHaveTextContent(TO_REVIEW_BADGE);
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
      const summary = mockPostSummarySetup(TO_REVIEW);
      setup(summary);

      const dialog = await openDialog(user, t('review'));
      const field = within(dialog).getByRole('textbox', { name: TITLE });

      expect(summary.read).toHaveBeenCalledOnce();
      expect(field).toHaveAccessibleDescription(
        t('dialog.wordCount', {
          count: MOCK_WORD_COUNT,
          max: POST_SUMMARY_MAX_WORDS,
        }),
      );
    });

    describe('on a published post', () => {
      const summary = mockPostSummarySetup(WRITTEN);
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
          summary: SUMMARY,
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
        stored: LONG_SUMMARY,
        problem: t('dialog.problems.TOO_MANY_WORDS', {
          max: POST_SUMMARY_MAX_WORDS,
        }),
      },
      {
        case: 'too many paragraphs',
        stored: times(POST_SUMMARY_MAX_BLOCKS + 1, () =>
          mockTextBlock(),
        ) as TPostSummary,
        problem: t('dialog.problems.TOO_MANY_BLOCKS', {
          max: POST_SUMMARY_MAX_BLOCKS,
        }),
      },
    ])('refuses to save $case and says why', async ({ stored, problem }) => {
      const summary = mockPostSummarySetup({ ...WRITTEN, summary: stored });
      setup(summary);

      const dialog = await openDialog(user, EDIT);
      const message = within(dialog).getByText(problem);
      await pressSave(user, dialog);

      expect(message).toBeVisible();
      expect(summary.save).not.toHaveBeenCalled();
    });
  });
});
