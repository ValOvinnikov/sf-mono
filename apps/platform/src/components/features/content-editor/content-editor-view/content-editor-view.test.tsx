import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_REFUSAL,
} from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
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
import {
  MOCK_REDIRECT_SOURCE,
  mockAutomaticRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { act, customRender, screen } from '@platform/testing/custom-render';
import { createMockFaker } from '@platform/testing/mock-faker';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

const UNTITLED_LINK = messages.contentEditor.untitled.replace(
  '{type}',
  messages.contentModel.link.title,
);

const { saveStatus: SAVE_STATUS, status: STATUS } = messages.contentEditor;
const TITLE_NAME = { name: messages.contentModel.link.fields.title.label };
const REDIRECT_FIELDS = messages.contentModel.redirect.fields;
const AUTOMATIC_REDIRECT_NOTICE =
  messages.contentEditor.automaticRedirectNotice;
const editorViewFaker = createMockFaker(8415);
const MOCK_EDIT = editorViewFaker.string.alpha(1);
const MOCK_SAVE_TIME = new Date(
  new Date(editorViewFaker.date.recent()).setSeconds(0, 0),
);
const EDITED_DOCUMENT = mockLinkDocument({
  title: `${MOCK_LINK_TITLE}${MOCK_EDIT}`,
});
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
  references: mockContentReferences(),
  siteAddress: MOCK_TENANT_DOMAIN,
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

  describe('for an automatic redirect', () => {
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;
    let user: UserEvent;
    let from: HTMLElement;

    beforeEach(() => {
      user = userEvent.setup();
      saveDraft = mockSaveContentDraft();
      setup({ document: mockAutomaticRedirectDocument(), saveDraft });
      from = screen.getByRole('textbox', {
        name: REDIRECT_FIELDS.source.label,
      });
    });

    it('says the site made it and it can’t be edited', () => {
      const notice = screen.getByText(AUTOMATIC_REDIRECT_NOTICE);

      expect(notice).toBeInTheDocument();
    });

    it('opens every field read-only, described by the notice', () => {
      const notes = screen.getByRole('textbox', {
        name: REDIRECT_FIELDS.description.label,
      });

      expect(from).toHaveValue(MOCK_REDIRECT_SOURCE);
      expect(from).toHaveAttribute('readonly');
      expect(notes).toHaveAttribute('readonly');
      expect(from).toHaveAccessibleDescription(
        expect.stringContaining(AUTOMATIC_REDIRECT_NOTICE),
      );
    });

    it('locks the include sub-pages switch', () => {
      const subPages = screen.getByRole('switch', {
        name: REDIRECT_FIELDS.isPrefix.label,
      });

      expect(subPages).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });

    it('names its language in words', () => {
      const language = screen.getByText(
        messages.languageNames[LOCALE_ISO_CODES.EN],
      );

      expect(language).toBeInTheDocument();
    });

    it('never saves a draft when a field is left', async () => {
      await user.click(from);
      await user.tab();

      expect(saveDraft).not.toHaveBeenCalled();
    });
  });

  describe('saving the draft', () => {
    let user: UserEvent;
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;

    const waitFor = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

    const typeInTitle = async () => {
      const titleInput = screen.getByRole('textbox', TITLE_NAME);

      await user.type(titleInput, MOCK_EDIT);
    };

    const saveAnEdit = async (
      overrides: Partial<Parameters<typeof ContentEditorView>[0]> = {},
    ) => {
      setup({ saveDraft, ...overrides });
      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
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
      let unmount: () => void;

      beforeEach(async () => {
        ({ unmount } = setup({ saveDraft }));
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

      it('saves the edit when the editor closes before the second is up', () => {
        act(unmount);

        expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
          document: EDITED_DOCUMENT,
          revision: MOCK_CONTENT_REVISION,
        });
      });
    });

    describe('a second after typing stops', () => {
      beforeEach(async () => {
        await saveAnEdit();
      });

      it('saves the whole draft at the revision it read', () => {
        const status = screen.getByRole('status');

        expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
          document: EDITED_DOCUMENT,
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

    it('sends an edit made during a save once that save returns', async () => {
      const { promise: firstSave, resolve: finishFirstSave } =
        Promise.withResolvers<{ outcome: 'SUCCESS'; revision: number }>();
      saveDraft.mockReturnValueOnce(firstSave);
      setup({ saveDraft });
      await typeInTitle();
      await user.tab();

      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      const callsWhileSaving = saveDraft.mock.calls.length;
      await act(async () => {
        finishFirstSave({
          outcome: ACTION_OUTCOME.SUCCESS,
          revision: MOCK_CONTENT_REVISION + 1,
        });
      });

      expect(callsWhileSaving).toBe(1);
      expect(saveDraft).toHaveBeenLastCalledWith({
        document: mockLinkDocument({
          title: `${MOCK_LINK_TITLE}${MOCK_EDIT}${MOCK_EDIT}`,
        }),
        revision: MOCK_CONTENT_REVISION + 1,
      });
    });

    it.each([
      [CONTENT_DOCUMENT_STATUS.PUBLISHED, CONTENT_DOCUMENT_STATUS.CHANGED],
      [CONTENT_DOCUMENT_STATUS.DRAFT, CONTENT_DOCUMENT_STATUS.DRAFT],
    ])(
      'shows a %s document as %s after its first save',
      async (status, after) => {
        await saveAnEdit({ status });

        const badge = screen.getByText(STATUS[after]);
        expect(badge).toBeInTheDocument();
      },
    );

    describe('when a save fails', () => {
      beforeEach(async () => {
        saveDraft.mockRejectedValueOnce(new Error());
        await saveAnEdit();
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

    it('keeps a draft that can never save from being retried', async () => {
      saveDraft.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
      });
      await saveAnEdit();

      await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

      const status = screen.getByRole('status');
      expect(saveDraft).toHaveBeenCalledTimes(1);
      expect(status).toHaveTextContent(SAVE_STATUS.FAILED);
    });

    it('saves again when the browser is back online after the last retry', async () => {
      saveDraft.mockRejectedValue(new Error());
      await saveAnEdit();
      for (const delay of CONTENT_DRAFT_RETRY_DELAYS_MS) await waitFor(delay);
      const callsWhileOffline = saveDraft.mock.calls.length;
      saveDraft.mockImplementation(mockSaveContentDraft());

      await act(async () => {
        window.dispatchEvent(new Event('online'));
      });

      expect(callsWhileOffline).toBe(CONTENT_DRAFT_RETRY_DELAYS_MS.length + 1);
      expect(saveDraft).toHaveBeenCalledTimes(callsWhileOffline + 1);
    });

    it('stops saving once the draft has changed elsewhere', async () => {
      saveDraft.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      });
      await saveAnEdit();

      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

      expect(saveDraft).toHaveBeenCalledTimes(1);
    });
  });
});
