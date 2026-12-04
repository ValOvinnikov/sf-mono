import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_PUBLISH_BAR_TEST_ID,
  CONTENT_SAVE_STATUS_TEST_ID,
  SITE_DETAILS_TYPE,
} from '@platform/constants/content-editor';
import { CONTENT_REVERT } from '@platform/constants/content-revert';
import messages from '@platform/i18n/messages/en.json';
import { mockSaveContentDraft } from '@platform/testing/content-editor/action-fixtures';
import {
  mockContentEditorDocument,
  mockContentEditorViewProps,
  mockDuplicateContentDocument,
} from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_CONTENT_LIST_PATH } from '@platform/testing/content-editor/list-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_REDIRECT_SOURCE,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { renderAsViewer } from '@platform/testing/content-editor/render-as-viewer';
import { MOCK_TRASH_SUCCESS } from '@platform/testing/content-editor/trash-fixtures';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockViewer } from '@platform/testing/memberships/fixtures';
import type { TContentViewer } from '@platform/utils/content-permissions/content-permissions';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ContentEditorView } from './content-editor-view';

vi.mock('@platform/i18n/base-navigation');

const tOwnerOnly = makeEnTranslator('contentEditor.ownerOnly');
const { sections: SECTIONS, pageNote: PAGE_NOTE } =
  messages.contentEditor.ownerOnly;
const REDIRECTS_NOTICE = tOwnerOnly('notice', { section: SECTIONS.REDIRECTS });
const PUBLISH_NAME = { name: messages.contentEditor.publish.publishAction };
const MORE_ACTIONS_NAME = { name: messages.contentTrash.moreActions };
const DELETE_NAME = { name: messages.contentEditor.trash.deleteButton };
const UNPUBLISH_NAME = {
  name: messages.contentEditor.revert[CONTENT_REVERT.UNPUBLISH].action,
};
const MOCK_VIEW_PROPS = mockContentEditorViewProps();

type TSetupOptions = {
  saveDraft?: ReturnType<typeof mockSaveContentDraft>;
  viewer?: TContentViewer;
};

const setup = (
  document: TContentDocument,
  { saveDraft = mockSaveContentDraft(), viewer }: TSetupOptions = {},
) =>
  renderAsViewer(
    <ContentEditorView
      {...MOCK_VIEW_PROPS}
      loaded={mockContentEditorDocument({
        document,
        status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
      })}
      actions={{
        ...MOCK_VIEW_PROPS.actions,
        saveDraft,
        moveToTrash: vi.fn().mockResolvedValue(MOCK_TRASH_SUCCESS),
        duplicate: {
          request: mockDuplicateContentDocument(),
          listPath: MOCK_CONTENT_LIST_PATH,
        },
      }}
    />,
    viewer,
  );

describe(`<${ContentEditorView.name}/> for an editor`, () => {
  describe('on an owner-only document', () => {
    let user: UserEvent;
    let saveDraft: ReturnType<typeof mockSaveContentDraft>;
    let from: HTMLElement;

    beforeEach(() => {
      user = userEvent.setup();
      saveDraft = mockSaveContentDraft();
      setup(mockRedirectDocument(), { saveDraft });
      from = screen.getByRole('textbox', {
        name: messages.contentModel.redirect.fields.source.label,
      });
    });

    it('says only the owner can change the section', () => {
      const notice = screen.getByText(REDIRECTS_NOTICE);

      expect(notice).toBeInTheDocument();
    });

    it('opens every field read-only, described by the notice', () => {
      expect(from).toHaveValue(MOCK_REDIRECT_SOURCE);
      expect(from).toHaveAttribute('readonly');
      expect(from).toHaveAccessibleDescription(
        expect.stringContaining(REDIRECTS_NOTICE),
      );
    });

    it('offers no Publish, More actions, save status or phone publish bar', () => {
      const publish = screen.queryByRole('button', PUBLISH_NAME);
      const moreActions = screen.queryByRole('button', MORE_ACTIONS_NAME);
      const saveStatus = screen.queryByTestId(CONTENT_SAVE_STATUS_TEST_ID);
      const publishBar = screen.queryByTestId(CONTENT_PUBLISH_BAR_TEST_ID);

      expect(publish).not.toBeInTheDocument();
      expect(moreActions).not.toBeInTheDocument();
      expect(saveStatus).not.toBeInTheDocument();
      expect(publishBar).not.toBeInTheDocument();
    });

    it('never saves a draft when a field is left', async () => {
      await user.click(from);
      await user.tab();

      expect(saveDraft).not.toHaveBeenCalled();
    });
  });

  it('names site details in the notice', () => {
    setup({ _id: MOCK_CONTENT_DOCUMENT_ID, _type: SITE_DETAILS_TYPE });
    const notice = screen.getByText(
      tOwnerOnly('notice', { section: SECTIONS.SITE_DETAILS }),
    );

    expect(notice).toBeInTheDocument();
  });

  describe('on a page', () => {
    let menu: HTMLElement;

    beforeEach(async () => {
      const user = userEvent.setup();
      setup(mockLandingPageDocument());
      const moreActions = screen.getByRole('button', MORE_ACTIONS_NAME);
      await user.click(moreActions);
      menu = await screen.findByRole('menu');
    });

    it('leaves Delete and Unpublish out of More actions', () => {
      const deleteItem = within(menu).queryByRole('menuitem', DELETE_NAME);
      const unpublish = within(menu).queryByRole('menuitem', UNPUBLISH_NAME);

      expect(deleteItem).not.toBeInTheDocument();
      expect(unpublish).not.toBeInTheDocument();
    });

    it('says only the owner can delete or unpublish pages', () => {
      const note = within(menu).getByText(PAGE_NOTE);

      expect(note).toBeInTheDocument();
    });
  });

  describe('on a post', () => {
    let menu: HTMLElement;

    beforeEach(async () => {
      const user = userEvent.setup();
      setup(mockPostDocument());
      const moreActions = screen.getByRole('button', MORE_ACTIONS_NAME);
      await user.click(moreActions);
      menu = await screen.findByRole('menu');
    });

    it('offers Delete and Unpublish as the owner sees them', () => {
      const deleteItem = within(menu).getByRole('menuitem', DELETE_NAME);
      const unpublish = within(menu).getByRole('menuitem', UNPUBLISH_NAME);

      expect(deleteItem).toBeInTheDocument();
      expect(unpublish).toBeInTheDocument();
    });

    it('adds no note', () => {
      const note = within(menu).queryByText(PAGE_NOTE);

      expect(note).not.toBeInTheDocument();
    });
  });

  it('shows the owner every control on an owner-only document', () => {
    setup(mockRedirectDocument(), { viewer: mockViewer() });
    const publish = screen.getAllByRole('button', PUBLISH_NAME);
    const notice = screen.queryByText(REDIRECTS_NOTICE);

    expect(publish).not.toHaveLength(0);
    expect(notice).not.toBeInTheDocument();
  });
});
