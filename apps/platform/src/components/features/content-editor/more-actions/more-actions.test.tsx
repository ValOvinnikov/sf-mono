import { ContentEditorView } from '@platform/components/features/content-editor/content-editor-view';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { mockDocumentInUseRefusal } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  LINK_TITLE_FIELD_NAME,
  mockChangedElsewhere,
  mockContentEditorDocument,
  mockContentEditorViewProps,
  mockLoadContentDraft,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_REVISION,
  MOCK_LINK_TITLE,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockLinkDocument,
  mockRevertContent,
  mockSiteDetailsDocument,
} from '@platform/testing/content-editor/fixtures';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { MoreActions } from './more-actions';

vi.mock('@platform/i18n/base-navigation');

const { UNPUBLISH, DISCARD } = messages.contentEditor.revert;
const STATUS = messages.contentEditor.status;
const tInUse = makeEnTranslator('contentEditor.inUse');
const MORE_ACTIONS_NAME = { name: messages.contentTrash.moreActions };
const UNPUBLISH_NAME = { name: UNPUBLISH.action };
const DISCARD_NAME = { name: DISCARD.action };
const MOCK_READER_DOCUMENT = mockLinkDocument({ title: MOCK_PERSON_NAME });
const MOCK_VIEW_PROPS = mockContentEditorViewProps();

const renderView = customRender(ContentEditorView, MOCK_VIEW_PROPS);

describe(`<${MoreActions.name}/>`, () => {
  let user: UserEvent;
  let unpublish: ReturnType<typeof mockRevertContent>;
  let discardChanges: ReturnType<typeof mockRevertContent>;
  let loadDraft: ReturnType<typeof mockLoadContentDraft>;

  const setup = (
    status: TContentDocumentStatus,
    document: TContentDocument = mockLinkDocument(),
  ) =>
    renderView({
      loaded: { document, revision: MOCK_CONTENT_REVISION, status },
      actions: {
        ...MOCK_VIEW_PROPS.actions,
        loadDraft,
        revert: { unpublish, discardChanges },
      },
    });

  const openMenu = async () => {
    const moreActions = screen.getByRole('button', MORE_ACTIONS_NAME);
    await user.click(moreActions);
    const menu = await screen.findByRole('menu');
    return within(menu)
      .queryAllByRole('menuitem')
      .map(({ textContent }) => textContent);
  };

  const choose = async (itemName: { name: string }) => {
    await openMenu();
    const item = screen.getByRole('menuitem', itemName);
    await user.click(item);
    return screen.findByRole('alertdialog');
  };

  const confirm = async (itemName: { name: string }) => {
    const dialog = await choose(itemName);
    const confirmButton = within(dialog).getByRole('button', itemName);
    await user.click(confirmButton);
  };

  beforeEach(() => {
    user = userEvent.setup();
    unpublish = mockRevertContent();
    discardChanges = mockRevertContent();
    loadDraft = mockLoadContentDraft(
      mockContentEditorDocument({
        document: MOCK_READER_DOCUMENT,
        revision: MOCK_NEXT_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
      }),
    );
  });

  it.each([
    [CONTENT_DOCUMENT_STATUS.PUBLISHED, [UNPUBLISH.action]],
    [CONTENT_DOCUMENT_STATUS.CHANGED, [UNPUBLISH.action, DISCARD.action]],
  ])('offers what a %s document can undo', async (status, items) => {
    setup(status);

    const offered = await openMenu();

    expect(offered).toEqual(items);
  });

  it('offers nothing for a draft', () => {
    setup(CONTENT_DOCUMENT_STATUS.DRAFT);
    const moreActions = screen.queryByRole('button', MORE_ACTIONS_NAME);

    expect(moreActions).not.toBeInTheDocument();
  });

  it('offers only Discard changes for a document that exists once', async () => {
    setup(CONTENT_DOCUMENT_STATUS.CHANGED, mockSiteDetailsDocument());

    const offered = await openMenu();

    expect(offered).toEqual([DISCARD.action]);
  });

  describe('unpublishing', () => {
    beforeEach(async () => {
      setup(CONTENT_DOCUMENT_STATUS.PUBLISHED);
      await confirm(UNPUBLISH_NAME);
    });

    it('unpublishes at the revision the editor read', () => {
      expect(unpublish).toHaveBeenCalledExactlyOnceWith({
        revision: MOCK_CONTENT_REVISION,
      });
    });

    it('says so, shows the Draft badge and keeps the content', async () => {
      const toast = await screen.findByText(UNPUBLISH.done);
      const badge = screen.getByText(STATUS.DRAFT);
      const title = screen.getByRole('textbox', LINK_TITLE_FIELD_NAME);

      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
      expect(title).toHaveValue(MOCK_LINK_TITLE);
    });
  });

  describe('discarding changes', () => {
    beforeEach(async () => {
      setup(CONTENT_DOCUMENT_STATUS.CHANGED);
      await confirm(DISCARD_NAME);
    });

    it('discards at the revision the editor read', () => {
      expect(discardChanges).toHaveBeenCalledExactlyOnceWith({
        revision: MOCK_CONTENT_REVISION,
      });
    });

    it('shows what readers see under the Published badge', async () => {
      const toast = await screen.findByText(DISCARD.done);
      const badge = screen.getByText(STATUS.PUBLISHED);
      const title = screen.getByRole('textbox', LINK_TITLE_FIELD_NAME);

      expect(toast).toBeVisible();
      expect(badge).toBeInTheDocument();
      expect(title).toHaveValue(MOCK_PERSON_NAME);
    });
  });

  it('says the page could not reload when discarding cannot show the result', async () => {
    loadDraft.mockResolvedValueOnce({ outcome: ACTION_OUTCOME.SERVER_ERROR });
    setup(CONTENT_DOCUMENT_STATUS.CHANGED);

    await confirm(DISCARD_NAME);
    const toast = await screen.findByText(DISCARD.reloadFailed);

    expect(toast).toBeVisible();
  });

  it('changes nothing when the dialog is cancelled', async () => {
    setup(CONTENT_DOCUMENT_STATUS.CHANGED);
    const dialog = await choose(DISCARD_NAME);
    const cancel = within(dialog).getByRole('button', {
      name: messages.confirmDialog.cancelButton,
    });

    await user.click(cancel);

    expect(discardChanges).not.toHaveBeenCalled();
  });

  it('opens the changed elsewhere dialog when someone saved first', async () => {
    unpublish.mockResolvedValueOnce(mockChangedElsewhere());
    setup(CONTENT_DOCUMENT_STATUS.PUBLISHED);

    await confirm(UNPUBLISH_NAME);
    const notice = await screen.findByText(
      messages.contentEditor.changedElsewhere.description,
    );

    expect(notice).toBeVisible();
  });

  it('lists where a published document still links to it and keeps it published', async () => {
    unpublish.mockResolvedValueOnce(mockDocumentInUseRefusal());
    setup(CONTENT_DOCUMENT_STATUS.PUBLISHED);

    await confirm(UNPUBLISH_NAME);
    const stillLinked = await screen.findByRole('alertdialog', {
      name: tInUse('title', { title: MOCK_LINK_TITLE }),
    });

    expect(stillLinked).toHaveAccessibleDescription(
      tInUse('description.UNPUBLISH'),
    );
    const failure = screen.queryByText(UNPUBLISH.failed);

    expect(failure).not.toBeInTheDocument();
  });

  it('says it couldn’t unpublish when the request fails', async () => {
    unpublish.mockResolvedValueOnce({ outcome: ACTION_OUTCOME.SERVER_ERROR });
    setup(CONTENT_DOCUMENT_STATUS.PUBLISHED);

    await confirm(UNPUBLISH_NAME);
    const toast = await screen.findByText(UNPUBLISH.failed);

    expect(toast).toBeVisible();
  });
});
