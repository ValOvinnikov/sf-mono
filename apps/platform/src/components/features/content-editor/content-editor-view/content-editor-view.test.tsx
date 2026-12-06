import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_DRAFT_RETRY_DELAYS_MS,
  CONTENT_DRAFT_SAVE_DELAY_MS,
  CONTENT_DRAFT_SAVE_REFUSAL,
} from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_PUBLISH_BAR_TEST_ID,
  CONTENT_SECTION,
  CONTENT_SAVE_STATUS_TEST_ID,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { CONTENT_REVERT } from '@platform/constants/content-revert';
import { useRouter } from '@platform/i18n/base-navigation';
import messages from '@platform/i18n/messages/en.json';
import type { TContentTrashResult } from '@platform/server/content/content-trash-access';
import type {
  TPublishContent,
  TPublishContentResult,
} from '@platform/server/content/publish-content-result';
import type {
  TSaveContentDraft,
  TSaveContentDraftResult,
} from '@platform/server/content/save-content-draft-action';
import {
  MOCK_DRAFT_SAVED,
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/action-fixtures';
import {
  LINK_TITLE_FIELD_NAME,
  MOCK_EDITED_LINK_DOCUMENT,
  MOCK_TITLE_EDIT,
  mockContentEditorViewProps,
  mockCreateContentDocument,
  mockLoadContentDraft,
  typeInLinkTitle,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  MOCK_LINK_TYPE_NAME,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_SOCIAL_LINKS_PATH,
  mockLinkDocument,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentProblem } from '@platform/testing/content-editor/problem-fixtures';
import {
  MOCK_REDIRECT_SOURCE,
  mockAutomaticRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { mockSocialProfile } from '@platform/testing/content-editor/social-profile-fixtures';
import { MOCK_TRASH_SUCCESS } from '@platform/testing/content-editor/trash-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import {
  act,
  customRender,
  screen,
  waitFor as waitForExpect,
  within,
} from '@platform/testing/custom-render';
import { MOCK_ARCHIVED_AT } from '@platform/testing/tenants/fixtures';
import { HOUR_MINUTE } from '@platform/utils/date-format-options/date-format-options';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { TITLE_FIELD } from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createTranslator } from 'next-intl';
import type { Mock } from 'vitest';

import type { TContentEditorHeading } from './content-editor-heading';
import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/base-navigation');

const {
  saveStatus: SAVE_STATUS,
  status: STATUS,
  publish: PUBLISH,
} = messages.contentEditor;
const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const PROBLEM_LINK_KEY = 'contentEditor.publish.problemLink';
const TITLE_PROBLEM_LINK = t(PROBLEM_LINK_KEY, {
  card: messages.contentModel.link.title,
  field: messages.contentModel.link.fields.title.label,
});
const REDIRECT_FIELDS = messages.contentModel.redirect.fields;
const AUTOMATIC_REDIRECT_NOTICE =
  messages.contentEditor.automaticRedirectNotice;
const editorViewFaker = createMockFaker(8415);
const MOCK_SAVE_TIME = new Date(
  new Date(editorViewFaker.date.recent()).setSeconds(0, 0),
);
const SAVED_AT_TIME = new Intl.DateTimeFormat('en', HOUR_MINUTE).format(
  MOCK_SAVE_TIME,
);
const DRAFT_SAVED = SAVE_STATUS.SAVED.replace('{time}', SAVED_AT_TIME);
const MOCK_BACK = {
  href: `${adminRoutes.dashboardContent(CONTENT_SECTION.LINKS)}?${editorViewFaker.lorem.slug()}`,
  label: messages.contentEditor.sections.links.name,
};
const LEAVE_DIALOG_NAME = { name: messages.leavePageDialog.title };
const MORE_ACTIONS_NAME = { name: messages.contentTrash.moreActions };
const DELETE_NAME = { name: messages.contentEditor.trash.deleteButton };
const { push } = vi.mocked(useRouter)();
const OPEN_PREVIEW_NAME = {
  name: new RegExp(messages.contentEditor.openPreview),
};
const MOCK_PREVIEW_HREF = adminRoutes.draftPreview(
  adminRoutes.dashboardDraftPreviews(),
  MOCK_LINK_TITLE,
);

type TSetupOptions = {
  document?: TContentDocument;
  status?: TContentDocumentStatus;
  saveDraft?: TSaveContentDraft;
  publishContent?: TPublishContent;
  moveToTrash?: () => Promise<TContentTrashResult>;
  archivedAt?: Date;
  hasPreviewPane?: boolean;
  heading?: TContentEditorHeading;
};

const MOCK_VIEW_PROPS = mockContentEditorViewProps();
const MOCK_HEADING = {
  badge: editorViewFaker.lorem.word(),
  description: editorViewFaker.lorem.sentence(),
};

const renderView = customRender(ContentEditorView, MOCK_VIEW_PROPS);

const setup = ({
  document = mockLinkDocument(),
  status = CONTENT_DOCUMENT_STATUS.PUBLISHED,
  saveDraft = mockSaveContentDraft(),
  publishContent = mockPublishContent(),
  moveToTrash,
  archivedAt,
  hasPreviewPane,
  heading,
}: TSetupOptions = {}) =>
  renderView({
    loaded: { document, revision: MOCK_CONTENT_REVISION, status },
    actions: {
      ...MOCK_VIEW_PROPS.actions,
      saveDraft,
      publishContent,
      moveToTrash,
      loadDraft: mockLoadContentDraft(),
      createContent: mockCreateContentDocument(),
    },
    archivedAt,
    hasPreviewPane,
    links: {
      list: MOCK_BACK.href,
      back: MOCK_BACK,
      preview: MOCK_PREVIEW_HREF,
      heading,
    },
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

    it('links back to the list it was opened from', () => {
      const backLink = screen.getByRole('link', { name: MOCK_BACK.label });

      expect(backLink).toHaveAttribute('href', MOCK_BACK.href);
    });

    it('keeps a publish bar for phones', () => {
      const publishBar = screen.getByTestId(CONTENT_PUBLISH_BAR_TEST_ID);

      expect(publishBar).toBeInTheDocument();
    });
  });

  describe('beside a preview pane', () => {
    beforeEach(() => {
      setup({ hasPreviewPane: true });
    });

    it('opens the draft preview in a new tab from the phone bar', () => {
      const link = screen.getByRole('link', OPEN_PREVIEW_NAME);

      expect(link).toHaveAttribute('href', MOCK_PREVIEW_HREF);
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('offers a pressed Preview button in the header', () => {
      const toggle = screen.getByRole('button', {
        name: messages.contentEditor.previewToggle,
        pressed: true,
      });

      expect(toggle).toBeInTheDocument();
    });
  });

  it('offers no preview link without a preview pane', () => {
    setup();
    const link = screen.queryByRole('link', OPEN_PREVIEW_NAME);

    expect(link).not.toBeInTheDocument();
  });

  it('marks the document with its heading’s badge and description', () => {
    setup({ heading: MOCK_HEADING });
    const badge = screen.getByText(MOCK_HEADING.badge);
    const description = screen.getByText(MOCK_HEADING.description);

    expect(badge).toBeVisible();
    expect(description).toBeVisible();
  });

  it('titles an untitled document by its type', () => {
    setup({ document: mockLinkDocument({ title: undefined }) });
    const title = screen.getByRole('heading', {
      level: 1,
      name: mockUntitledTitle(MOCK_LINK_TYPE_NAME),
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
    setup({ archivedAt: MOCK_ARCHIVED_AT });
    const notice = screen.getByText(messages.archivedTenantNotice.title);

    expect(notice).toBeInTheDocument();
  });

  describe('with its more actions', () => {
    let user: UserEvent;
    let moveToTrash: Mock<() => Promise<TContentTrashResult>>;

    beforeEach(() => {
      user = userEvent.setup();
      moveToTrash = vi.fn().mockResolvedValue(MOCK_TRASH_SUCCESS);
    });

    it('moves the document to the trash and returns to the list', async () => {
      setup({ moveToTrash });
      const moreActions = screen.getByRole('button', MORE_ACTIONS_NAME);

      await user.click(moreActions);
      const deleteItem = await screen.findByRole('menuitem', DELETE_NAME);
      await user.click(deleteItem);
      const dialog = await screen.findByRole('alertdialog');
      const confirm = within(dialog).getByRole('button', DELETE_NAME);
      await user.click(confirm);

      expect(moveToTrash).toHaveBeenCalledOnce();
      await waitForExpect(() => {
        expect(push).toHaveBeenCalledWith(MOCK_BACK.href);
      });
    });

    it('keeps Delete for a redirect the site made', async () => {
      setup({ moveToTrash, document: mockAutomaticRedirectDocument() });
      const moreActions = screen.getByRole('button', MORE_ACTIONS_NAME);

      await user.click(moreActions);
      const deleteItem = await screen.findByRole('menuitem', DELETE_NAME);
      const unpublish = screen.queryByRole('menuitem', {
        name: messages.contentEditor.revert[CONTENT_REVERT.UNPUBLISH].action,
      });

      expect(deleteItem).toBeInTheDocument();
      expect(unpublish).not.toBeInTheDocument();
    });

    it.each([
      ['a document', mockLinkDocument()],
      ['a redirect the site made', mockAutomaticRedirectDocument()],
    ])('offers none for %s on an archived site', (_, document) => {
      setup({ moveToTrash, document, archivedAt: MOCK_ARCHIVED_AT });
      const moreActions = screen.queryByRole('button', MORE_ACTIONS_NAME);

      expect(moreActions).not.toBeInTheDocument();
    });

    it.each(['settings_site', 'page_home'])(
      'offers none for %s, which cannot be deleted',
      (type) => {
        setup({
          moveToTrash,
          document: { _id: MOCK_CONTENT_DOCUMENT_ID, _type: type },
        });
        const moreActions = screen.queryByRole('button', MORE_ACTIONS_NAME);

        expect(moreActions).not.toBeInTheDocument();
      },
    );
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

    const typeInTitle = () => typeInLinkTitle(user);

    const saveAnEdit = async (overrides: TSetupOptions = {}) => {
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
        const status = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);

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
          document: MOCK_EDITED_LINK_DOCUMENT,
          revision: MOCK_CONTENT_REVISION,
        });
      });
    });

    describe('a second after typing stops', () => {
      beforeEach(async () => {
        await saveAnEdit();
      });

      it('saves the whole draft at the revision it read', () => {
        const status = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);

        expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
          document: MOCK_EDITED_LINK_DOCUMENT,
          revision: MOCK_CONTENT_REVISION,
        });
        expect(status).toHaveTextContent(DRAFT_SAVED);
      });

      it('sends the next save at the revision the last one returned', async () => {
        await typeInTitle();
        await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);

        expect(saveDraft).toHaveBeenLastCalledWith(
          expect.objectContaining({ revision: MOCK_NEXT_CONTENT_REVISION }),
        );
      });
    });

    it('sends an edit made during a save once that save returns', async () => {
      const { promise: firstSave, resolve: finishFirstSave } =
        Promise.withResolvers<TSaveContentDraftResult>();
      saveDraft.mockReturnValueOnce(firstSave);
      setup({ saveDraft });
      await typeInTitle();
      await user.tab();

      await typeInTitle();
      await waitFor(CONTENT_DRAFT_SAVE_DELAY_MS);
      const callsWhileSaving = saveDraft.mock.calls.length;
      await act(async () => {
        finishFirstSave(MOCK_DRAFT_SAVED);
      });

      expect(callsWhileSaving).toBe(1);
      expect(saveDraft).toHaveBeenLastCalledWith({
        document: mockLinkDocument({
          title: `${MOCK_LINK_TITLE}${MOCK_TITLE_EDIT}${MOCK_TITLE_EDIT}`,
        }),
        revision: MOCK_NEXT_CONTENT_REVISION,
      });
    });

    it.each([
      [
        CONTENT_DOCUMENT_STATUS.PUBLISHED,
        false,
        CONTENT_DOCUMENT_STATUS.CHANGED,
      ],
      [CONTENT_DOCUMENT_STATUS.DRAFT, false, CONTENT_DOCUMENT_STATUS.DRAFT],
      [
        CONTENT_DOCUMENT_STATUS.PUBLISHED,
        true,
        CONTENT_DOCUMENT_STATUS.PUBLISHED,
      ],
      [
        CONTENT_DOCUMENT_STATUS.CHANGED,
        true,
        CONTENT_DOCUMENT_STATUS.PUBLISHED,
      ],
    ])(
      'shows a %s document, matching published %s, as %s after a save',
      async (status, matchesPublished, after) => {
        saveDraft.mockResolvedValueOnce({
          ...MOCK_DRAFT_SAVED,
          matchesPublished,
        });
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
        const status = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
        const retryButton = screen.getByRole('button', {
          name: SAVE_STATUS.retry,
        });

        expect(status).toHaveTextContent(SAVE_STATUS.FAILED);
        expect(retryButton).toBeInTheDocument();
      });

      it('retries by itself and saves', async () => {
        await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

        const status = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
        expect(saveDraft).toHaveBeenCalledTimes(2);
        expect(status).toHaveTextContent(DRAFT_SAVED);
      });

      it('warns before going back to the list while it still can’t save', async () => {
        saveDraft.mockRejectedValue(new Error());
        const backLink = screen.getByRole('link', { name: MOCK_BACK.label });

        await user.click(backLink);

        const dialog = await screen.findByRole(
          'alertdialog',
          LEAVE_DIALOG_NAME,
        );
        expect(dialog).toBeVisible();
        expect(push).not.toHaveBeenCalled();
      });

      it('saves again on Retry', async () => {
        const retryButton = screen.getByRole('button', {
          name: SAVE_STATUS.retry,
        });

        await user.click(retryButton);

        expect(saveDraft).toHaveBeenCalledTimes(2);
      });
    });

    it('goes back to the list without a warning once the draft is saved', async () => {
      await saveAnEdit();
      const backLink = screen.getByRole('link', { name: MOCK_BACK.label });

      await user.click(backLink);

      const dialog = screen.queryByRole('alertdialog', LEAVE_DIALOG_NAME);
      expect(dialog).not.toBeInTheDocument();
      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_BACK.href);
    });

    it('keeps a draft that can never save from being retried', async () => {
      saveDraft.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
      });
      await saveAnEdit();

      await waitFor(CONTENT_DRAFT_RETRY_DELAYS_MS[0]);

      const status = screen.getByTestId(CONTENT_SAVE_STATUS_TEST_ID);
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
  });

  describe('publishing', () => {
    let user: UserEvent;
    let publishContent: ReturnType<typeof mockPublishContent>;

    const publishButton = (name = PUBLISH.publishAction) => {
      const [button] = screen.getAllByRole('button', { name });
      return button!;
    };

    const failWith = (problems = [mockContentProblem([TITLE_FIELD])]) =>
      publishContent.mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.INVALID,
        problems,
      });

    const publishDraft = async (overrides: TSetupOptions = {}) => {
      const view = setup({
        publishContent,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
        ...overrides,
      });
      await user.click(publishButton());
      return view;
    };

    beforeEach(() => {
      user = userEvent.setup();
      publishContent = mockPublishContent();
    });

    describe('a valid draft', () => {
      beforeEach(async () => {
        await publishDraft();
      });

      it('publishes at the revision the editor read', () => {
        expect(publishContent).toHaveBeenCalledExactlyOnceWith({
          revision: MOCK_CONTENT_REVISION,
        });
      });

      it('says it is published and shows the Published badge', async () => {
        const toast = await screen.findByText(PUBLISH.publishedToast);
        const badge = screen.getByText(STATUS.PUBLISHED);

        expect(toast).toBeVisible();
        expect(badge).toBeInTheDocument();
      });
    });

    it('publishes from the phone publish bar the same way', async () => {
      setup({ publishContent, status: CONTENT_DOCUMENT_STATUS.DRAFT });
      const publishBar = screen.getByTestId(CONTENT_PUBLISH_BAR_TEST_ID);

      const barPublish = within(publishBar).getByRole('button', {
        name: PUBLISH.publishAction,
      });

      await user.click(barPublish);

      expect(publishContent).toHaveBeenCalledTimes(1);
    });

    describe('with no draft', () => {
      beforeEach(() => {
        setup({ publishContent });
      });

      it('does not publish when Publish is pressed', async () => {
        await user.click(publishButton());

        expect(publishContent).not.toHaveBeenCalled();
      });

      it('says beside Publish that there is nothing to publish', () => {
        expect(publishButton()).toHaveAccessibleDescription(
          PUBLISH.nothingToPublish,
        );
      });
    });

    it.each([
      ['on an archived site', { archivedAt: MOCK_ARCHIVED_AT }],
      ['an automatic redirect', { document: mockAutomaticRedirectDocument() }],
    ])('keeps Publish from publishing %s', async (_label, props) => {
      await publishDraft(props);

      expect(publishContent).not.toHaveBeenCalled();
    });

    it('saves the last edit before publishing it', async () => {
      const saveDraft = mockSaveContentDraft();
      setup({ publishContent, saveDraft });
      await typeInLinkTitle(user);

      await user.click(publishButton());

      expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
        document: MOCK_EDITED_LINK_DOCUMENT,
        revision: MOCK_CONTENT_REVISION,
      });
      expect(publishContent).toHaveBeenCalledExactlyOnceWith({
        revision: MOCK_NEXT_CONTENT_REVISION,
      });
    });

    describe('with an edit typed while the publish is pending', () => {
      let saveDraft: ReturnType<typeof mockSaveContentDraft>;
      let unmount: () => void;
      let finishPublish: (result: TPublishContentResult) => void;

      const publishReturns = () =>
        act(async () => {
          finishPublish({
            outcome: ACTION_OUTCOME.SUCCESS,
            revision: MOCK_NEXT_CONTENT_REVISION,
            problems: [],
          });
        });

      beforeEach(async () => {
        const pending = Promise.withResolvers<TPublishContentResult>();
        finishPublish = pending.resolve;
        publishContent.mockReturnValueOnce(pending.promise);
        saveDraft = mockSaveContentDraft();
        ({ unmount } = await publishDraft({ saveDraft }));
        await typeInLinkTitle(user);
      });

      it('saves it at the revision the publish returns', async () => {
        await user.tab();
        const savesWhilePublishing = saveDraft.mock.calls.length;

        await publishReturns();

        expect(savesWhilePublishing).toBe(0);
        expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
          document: MOCK_EDITED_LINK_DOCUMENT,
          revision: MOCK_NEXT_CONTENT_REVISION,
        });
      });

      it('still saves it when the editor closes before the publish returns', async () => {
        act(unmount);

        await publishReturns();

        expect(saveDraft).toHaveBeenCalledExactlyOnceWith({
          document: MOCK_EDITED_LINK_DOCUMENT,
          revision: MOCK_NEXT_CONTENT_REVISION,
        });
      });
    });

    it('says it couldn’t publish when the publish fails', async () => {
      publishContent.mockRejectedValueOnce(new Error());

      await publishDraft();

      const toast = await screen.findByText(PUBLISH.failed);
      expect(toast).toBeVisible();
    });

    describe('a draft with a missing required value', () => {
      beforeEach(async () => {
        failWith();
        await publishDraft({
          document: mockLinkDocument({ title: undefined }),
        });
      });

      it('lists the problem by its field', () => {
        const dialog = screen.getByRole('alertdialog', {
          name: t('contentEditor.publish.problemsTitle', { count: 1 }),
        });
        const link = within(dialog).getByRole('button', {
          name: TITLE_PROBLEM_LINK,
        });

        expect(link).toBeInTheDocument();
        expect(dialog).toHaveTextContent(messages.contentModel.rules.REQUIRED);
      });

      it('puts the cursor in the field when the problem is chosen', async () => {
        const link = screen.getByRole('button', { name: TITLE_PROBLEM_LINK });
        await user.click(link);

        const titleInput = await screen.findByRole(
          'textbox',
          LINK_TITLE_FIELD_NAME,
        );
        await waitForExpect(() => expect(titleInput).toHaveFocus());
        const dialog = screen.queryByRole('alertdialog');
        expect(dialog).not.toBeInTheDocument();
      });
    });

    it('opens a list member to put the cursor in its field', async () => {
      const profile = mockSocialProfile();
      failWith([
        mockContentProblem([
          ...MOCK_SOCIAL_LINKS_PATH,
          { _key: String(profile._key) },
          'platform',
        ]),
      ]);
      await publishDraft({
        document: mockPersonDocument({ socialLinks: [profile] }),
      });

      const { socialProfile } = messages.contentModel;
      const link = screen.getByRole('button', {
        name: t(PROBLEM_LINK_KEY, {
          card: messages.contentModel.person.title,
          field: socialProfile.fields.platform.label,
        }),
      });

      await user.click(link);

      const [firstPlatform] = screen.getAllByRole('radio');
      await waitForExpect(() => expect(firstPlatform).toHaveFocus());
    });
  });
});
