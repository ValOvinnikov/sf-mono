import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
} from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_DRAFT_SAVE_REFUSAL,
  CONTENT_PUBLISH_BAR_TEST_ID,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  mockLinkDocument,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { act, customRender, screen } from '@platform/testing/custom-render';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { ACTION_OUTCOME } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

const UNTITLED_LINK = messages.contentEditor.untitled.replace(
  '{type}',
  messages.contentModel.link.title,
);

const { saveStatus: SAVE_STATUS, status: STATUS } = messages.contentEditor;
const TITLE_NAME = { name: messages.contentModel.link.fields.title.label };
const MOCK_EDIT = 'x';
const MOCK_SAVE_TIME = new Date(Date.UTC(2026, 0, 1, 9, 30));
const SAVED_AT_TIME = new Intl.DateTimeFormat('en', HOUR_MINUTE).format(
  MOCK_SAVE_TIME,
);
const DRAFT_SAVED = SAVE_STATUS.SAVED.replace('{time}', SAVED_AT_TIME);

const setup = customRender(ContentEditorView, {
  document: mockLinkDocument(),
  revision: MOCK_CONTENT_REVISION,
  saveDraft: mockSaveContentDraft(),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  context: MOCK_CONTENT_MODEL_CONTEXT,
  archivedAt: undefined,
});

describe(`<${ContentEditorView.name}/>`, () => {
  describe('with a titled document', () => {
    beforeEach(() => {
      setup();
    });

    it('titles the page with the document’s title', () => {
      const title = screen.getByRole('heading', {
        level: 1,
        name: MOCK_LINK_TITLE,
      });

      expect(title).toBeInTheDocument();
    });

    it('keeps a publish bar for phones', () => {
      const publishBar = screen.getByTestId(CONTENT_PUBLISH_BAR_TEST_ID);

      expect(publishBar).toBeInTheDocument();
    });
  });

  it('titles an untitled document by its type', () => {
    setup({ document: mockLinkDocument({ title: undefined }) });
    const title = screen.getByRole('heading', {
      level: 1,
      name: UNTITLED_LINK,
    });

    expect(title).toBeInTheDocument();
  });

  it.each([
    CONTENT_DOCUMENT_STATUS.DRAFT,
    CONTENT_DOCUMENT_STATUS.PUBLISHED,
    CONTENT_DOCUMENT_STATUS.CHANGED,
  ])('shows the %s status', (status) => {
    setup({ status });
    const badge = screen.getByText(messages.contentEditor.status[status]);

    expect(badge).toBeInTheDocument();
  });

  it('shows the archived notice on an archived site', () => {
    setup({ archivedAt: new Date(0) });
    const notice = screen.getByText(messages.archivedTenantNotice.title);

    expect(notice).toBeInTheDocument();
  });

  describe('saving the draft', () => {
    let user: UserEvent;
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;

    const waitFor = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

    const typeInTitle = async () => {
      const titleInput = screen.getByRole('textbox', TITLE_NAME);

      await user.type(titleInput, MOCK_EDIT);
    };

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true, now: MOCK_SAVE_TIME });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      saveDraft = mockSaveContentDraft();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    describe('after an edit', () => {
      beforeEach(async () => {
        setup({ saveDraft });
        await typeInTitle();
      });

      it('shows the edit as unsaved until the save runs', () => {
        const status = screen.getByRole('status');

        expect(status).toHaveTextContent(SAVE_STATUS.UNSAVED);
        expect(saveDraft).not.toHaveBeenCalled();
      });

      it('saves at once when the field is left', async () => {
        await user.tab();

        expect(saveDraft).toHaveBeenCalledTimes(1);
      });

      describe('a second after typing stops', () => {
        beforeEach(async () => {
          await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
        });

        it('saves the whole draft at the revision it read', () => {
          const status = screen.getByRole('status');

          expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
            document: mockLinkDocument({
              title: `${MOCK_LINK_TITLE}${MOCK_EDIT}`,
            }),
            revision: MOCK_CONTENT_REVISION,
          });
          expect(status).toHaveTextContent(DRAFT_SAVED);
        });

        it('sends the next save at the revision the last one returned', async () => {
          await typeInTitle();
          await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

          expect(saveDraft).toHaveBeenLastCalledWith(
            expect.objectContaining({ revision: MOCK_CONTENT_REVISION + 1 }),
          );
        });
      });
    });

    it.each([
      [CONTENT_DOCUMENT_STATUS.PUBLISHED, CONTENT_DOCUMENT_STATUS.CHANGED],
      [CONTENT_DOCUMENT_STATUS.DRAFT, CONTENT_DOCUMENT_STATUS.DRAFT],
    ])(
      'shows a %s document as %s after its first save',
      async (status, after) => {
        setup({ saveDraft, status });

        await typeInTitle();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

        const badge = screen.getByText(STATUS[after]);
        expect(badge).toBeInTheDocument();
      },
    );

    describe('when a save fails', () => {
      beforeEach(async () => {
        saveDraft.mockRejectedValueOnce(new Error());
        setup({ saveDraft });
        await typeInTitle();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      });

      it('says it couldn’t save and offers Retry', () => {
        const status = screen.getByRole('status');
        const retryButton = screen.getByRole('button', {
          name: SAVE_STATUS.retry,
        });

        expect(status).toHaveTextContent(SAVE_STATUS.FAILED);
        expect(retryButton).toBeInTheDocument();
      });

      it('retries by itself and saves', async () => {
        await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

        const status = screen.getByRole('status');
        expect(saveDraft).toHaveBeenCalledTimes(2);
        expect(status).toHaveTextContent(DRAFT_SAVED);
      });

      it('saves again on Retry', async () => {
        const retryButton = screen.getByRole('button', {
          name: SAVE_STATUS.retry,
        });

        await user.click(retryButton);

        expect(saveDraft).toHaveBeenCalledTimes(2);
      });
    });

    it('stops saving once the draft has changed elsewhere', async () => {
      saveDraft.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      });
      setup({ saveDraft });

      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

      expect(saveDraft).toHaveBeenCalledTimes(1);
    });

    it('never saves on an archived site', async () => {
      setup({ saveDraft, archivedAt: new Date(0) });

      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

      const titleInput = screen.getByRole('textbox', TITLE_NAME);
      expect(titleInput).toHaveAttribute('readonly');
      expect(saveDraft).not.toHaveBeenCalled();
    });
  });
});
