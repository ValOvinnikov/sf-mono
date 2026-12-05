import { AI_SUGGEST_REFUSAL } from '@platform/constants/ai-assistance';
import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { mockPostAiAssistSetup } from '@platform/testing/content-editor/post-ai-assist-fixtures';
import {
  mockPostEditorActions,
  mockPostEditorViewProps,
} from '@platform/testing/content-editor/post-editor-view-fixtures';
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
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { MOCK_PLANS_HREF } from '@platform/testing/settings-features/fixtures';
import { DAY_MONTH_LONG_UTC } from '@platform/utils/date-format-options/date-format-options';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import { utcNextMonthStart } from '@shinefold/utils/date';
import { toOutcome } from '@shinefold/utils/to-outcome';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PostEditorView } from './post-editor-view';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('postEditor.aiAssist');
const INTRODUCTION = {
  name: new RegExp(`^${messages.postEditor.introduction}`),
};
const SEARCH_AND_SHARING = { name: messages.postEditor.searchAndSharing };
const META_TITLE = { name: messages.contentModel.seo.fields.metaTitle.label };
const META_DESCRIPTION = {
  name: messages.contentModel.seo.fields.metaDescription.label,
};
const SUGGEST = {
  name: t('suggestLabel', { field: AI_ASSIST_FIELD.INTRODUCTION }),
};
const SUGGEST_AGAIN = {
  name: t('suggestAgainLabel', { field: AI_ASSIST_FIELD.INTRODUCTION }),
};
const KEEP = { name: t('keep') };
const CLEAR = { name: t('clear') };
const PLANS = { name: t('plansLink') };
const SUGGESTED = t('suggested');
const COUNT = t('count', MOCK_SUMMARY_ALLOWANCE);
const aiFaker = createMockFaker(8908);
const MOCK_INTRODUCTION = aiFaker.lorem.sentence();
const MOCK_META_TITLE = aiFaker.lorem.words(4);
const MOCK_META_DESCRIPTION = aiFaker.lorem.sentence();
const MOCK_TYPED = aiFaker.lorem.word();
const MOCK_USED_UP = { ...MOCK_SUMMARY_ALLOWANCE, left: 0 };

const renderView = customRender(PostEditorView, mockPostEditorViewProps());

type TSetup = {
  aiAssist?: ReturnType<typeof mockPostAiAssistSetup>;
  summary?: ReturnType<typeof mockPostSummarySetup>;
  document?: TContentDocument;
  saveDraft?: ReturnType<typeof mockSaveContentDraft>;
};

const setup = ({
  aiAssist = mockPostAiAssistSetup({
    [AI_ASSIST_FIELD.INTRODUCTION]: MOCK_INTRODUCTION,
  }),
  summary = mockPostSummarySetup(),
  document = mockPostDocument(),
  saveDraft = mockSaveContentDraft(),
}: TSetup = {}) => {
  renderView({
    loaded: mockContentEditorDocument({
      document,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    actions: mockPostEditorActions({ saveDraft }),
    post: { ...mockPostEditorViewProps().post, summary, aiAssist },
  });
  return { aiAssist, summary, saveDraft };
};

const failingSetup = () => {
  const aiAssist = mockPostAiAssistSetup();
  aiAssist.suggest.mockResolvedValue(toOutcome(ACTION_OUTCOME.SERVER_ERROR));
  return aiAssist;
};

const pressSuggest = async (user: UserEvent) => {
  const [suggest] = screen.getAllByRole('button', SUGGEST);
  await user.click(suggest!);
};

const suggestIntroduction = async (user: UserEvent) => {
  await pressSuggest(user);
  const introduction = screen.getByRole('textbox', INTRODUCTION);
  await waitFor(() => expect(introduction).toHaveValue(MOCK_INTRODUCTION));
  return introduction;
};

describe(`<${PostEditorView.name}/> AI assistance`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
  });

  describe('a post with an empty introduction', () => {
    let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;
    let summary: ReturnType<typeof mockPostSummarySetup>;

    beforeEach(() => {
      ({ aiAssist, summary } = setup());
    });

    it('offers Suggest on it', () => {
      const suggests = screen.getAllByRole('button', SUGGEST);

      expect(suggests).not.toHaveLength(0);
    });

    it('offers no Suggest once a person typed in it', async () => {
      const introduction = screen.getByRole('textbox', INTRODUCTION);

      await user.type(introduction, MOCK_TYPED);
      const suggest = screen.queryByRole('button', SUGGEST);

      expect(suggest).not.toBeInTheDocument();
    });

    it('shows the count of assists left', () => {
      const count = screen.getByText(COUNT);

      expect(count).toBeInTheDocument();
    });

    describe('once suggested', () => {
      let introduction: HTMLElement;

      beforeEach(async () => {
        introduction = await suggestIntroduction(user);
      });

      it('fills it, marks it suggested and reads the allowance again', async () => {
        const badge = screen.getByText(SUGGESTED);
        const suggestAgain = screen.getAllByRole('button', SUGGEST_AGAIN);

        expect(aiAssist.suggest).toHaveBeenCalledWith(LOCALE_ISO_CODES.EN, [
          AI_ASSIST_FIELD.INTRODUCTION,
        ]);
        expect(badge).toBeInTheDocument();
        expect(suggestAgain).not.toHaveLength(0);
        await waitFor(() => expect(summary.read).toHaveBeenCalled());
      });

      it('drops the mark on Keep, leaves the text and focuses the field', async () => {
        const keep = screen.getByRole('button', KEEP);

        await user.click(keep);
        const badge = screen.queryByText(SUGGESTED);

        expect(badge).not.toBeInTheDocument();
        expect(introduction).toHaveValue(MOCK_INTRODUCTION);
        expect(introduction).toHaveFocus();
      });

      it('drops the mark when the person edits the suggestion', async () => {
        await user.type(introduction, MOCK_TYPED);
        const badge = screen.queryByText(SUGGESTED);

        expect(badge).not.toBeInTheDocument();
      });

      it('empties it on Clear, focuses it and offers Suggest again', async () => {
        const clear = screen.getByRole('button', CLEAR);

        await user.click(clear);
        const suggests = screen.getAllByRole('button', SUGGEST);

        expect(introduction).toHaveValue('');
        expect(introduction).toHaveFocus();
        expect(suggests).not.toHaveLength(0);
      });
    });
  });

  describe('a suggestion the draft saves', () => {
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;

    beforeEach(async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      ({ saveDraft } = setup());
      await suggestIntroduction(user);
      await act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('keeps the mark in the stored document', () => {
      expect(saveDraft).toHaveBeenLastCalledWith({
        document: expect.objectContaining({
          [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.INTRODUCTION],
        }),
        revision: expect.anything(),
      });
    });
  });

  it('shows a stored mark when the post opens', () => {
    setup({
      document: mockPostDocument({
        [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.INTRODUCTION],
      }),
    });
    const badge = screen.getByText(SUGGESTED);

    expect(badge).toBeInTheDocument();
  });

  describe('a suggestion that fails', () => {
    beforeEach(async () => {
      setup({ aiAssist: failingSetup() });
      await pressSuggest(user);
    });

    it('says so under the field and leaves it empty', async () => {
      const alert = await screen.findByRole('alert');
      const introduction = screen.getByRole('textbox', INTRODUCTION);

      expect(alert).toHaveTextContent(t('failed'));
      expect(introduction).toHaveValue('');
    });

    it('drops the message on the first typed character', async () => {
      await screen.findByRole('alert');
      const introduction = screen.getByRole('textbox', INTRODUCTION);

      await user.type(introduction, MOCK_TYPED);
      const alert = screen.queryByRole('alert');

      expect(alert).not.toBeInTheDocument();
    });
  });

  describe('with no assists left', () => {
    beforeEach(() => {
      setup({
        summary: mockPostSummarySetup(
          mockPostSummaryRead({ allowance: MOCK_USED_UP }),
        ),
      });
    });

    it('says when more arrive and links to the plans', () => {
      const date = new Intl.DateTimeFormat(
        LOCALE_ISO_CODES.EN,
        DAY_MONTH_LONG_UTC,
      ).format(utcNextMonthStart(new Date()));
      const [message] = screen.getAllByText(t('usedUp', { date }), {
        exact: false,
      });
      const [plans] = screen.getAllByRole('link', PLANS);

      expect(message).toBeInTheDocument();
      expect(plans).toHaveAttribute('href', MOCK_PLANS_HREF);
    });

    it('still lets the person type', async () => {
      const introduction = screen.getByRole('textbox', INTRODUCTION);

      await user.type(introduction, MOCK_TYPED);

      expect(introduction).toHaveValue(MOCK_TYPED);
    });
  });

  describe('a refusal because the allowance ran out meanwhile', () => {
    let summary: ReturnType<typeof mockPostSummarySetup>;

    beforeEach(async () => {
      const aiAssist = mockPostAiAssistSetup();
      aiAssist.suggest.mockResolvedValue(
        refusedOutcome(AI_SUGGEST_REFUSAL.ALLOWANCE_USED),
      );
      ({ summary } = setup({ aiAssist }));
      await pressSuggest(user);
    });

    it('reads the allowance again and shows no failure', async () => {
      await waitFor(() => expect(summary.read).toHaveBeenCalled());
      const alert = screen.queryByRole('alert');

      expect(alert).not.toBeInTheDocument();
    });
  });

  describe('the SEO card with a meta title', () => {
    let aiAssist: ReturnType<typeof mockPostAiAssistSetup>;

    beforeEach(async () => {
      aiAssist = mockPostAiAssistSetup({
        [AI_ASSIST_FIELD.META_DESCRIPTION]: MOCK_META_DESCRIPTION,
      });
      setup({
        aiAssist,
        document: mockPostDocument({
          [POST_FIELD.SEO]: { [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE },
        }),
      });
      const trigger = screen.getByRole('button', SEARCH_AND_SHARING);
      await user.click(trigger);
    });

    it('fills every empty field with one request and counts them to review', async () => {
      const fillEmpty = screen.getByRole('button', {
        name: new RegExp(t('fillEmpty', { count: 3 })),
      });
      const description = screen.getByRole('textbox', META_DESCRIPTION);
      const title = screen.getByRole('textbox', META_TITLE);

      await user.click(fillEmpty);

      await waitFor(() =>
        expect(description).toHaveValue(MOCK_META_DESCRIPTION),
      );
      expect(aiAssist.suggest).toHaveBeenCalledExactlyOnceWith(
        LOCALE_ISO_CODES.EN,
        [
          AI_ASSIST_FIELD.META_DESCRIPTION,
          AI_ASSIST_FIELD.SOCIAL_TITLE,
          AI_ASSIST_FIELD.SOCIAL_DESCRIPTION,
        ],
      );
      const toReview = screen.getByText(t('toReview', { count: 1 }));

      expect(title).toHaveValue(MOCK_META_TITLE);
      expect(toReview).toBeVisible();
    });
  });

  describe('with AI assistance off', () => {
    beforeEach(() => {
      setup({
        summary: mockPostSummarySetup(mockPostSummaryRead({ isAiOff: true })),
      });
    });

    it('shows no Suggest and no count', () => {
      const suggest = screen.queryByRole('button', SUGGEST);
      const count = screen.queryByText(COUNT);

      expect(suggest).not.toBeInTheDocument();
      expect(count).not.toBeInTheDocument();
    });
  });
});
