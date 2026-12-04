import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { usePathname } from '@platform/i18n/base-navigation';
import messages from '@platform/i18n/messages/en.json';
import type { TSharedChange } from '@platform/server/content/publish-set/publish-set-types';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  MOCK_SECTION_ID,
  MOCK_SECTION_TITLE,
} from '@platform/testing/content-editor/publish-set-fixtures';
import { customRender, screen, waitFor } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { contentEditorRoutes } from '@platform/utils/content-editor-routes/content-editor-routes';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { SharedChangeDialog } from './shared-change-dialog';

vi.mock('@platform/i18n/base-navigation');

const t = makeEnTranslator('contentEditor.publish');
const PUBLISH = messages.contentEditor.publish;
const MOCK_DIALOG_TITLE = t('sharedTitle', { count: 2 });
const MOCK_ABOUT = { id: mockPageId(), type: ADDED_PAGE_TYPE, title: 'About' };
const MOCK_PRICING = {
  id: mockPageId(),
  type: ADDED_PAGE_TYPE,
  title: 'Pricing',
};
const MOCK_CHANGE: TSharedChange = {
  id: MOCK_SECTION_ID,
  type: ADDED_PAGE_TYPE,
  title: MOCK_SECTION_TITLE,
  pages: [MOCK_ABOUT, MOCK_PRICING],
};
const MOCK_CHANGE_LINE = t('sharedUsedOn', { title: MOCK_SECTION_TITLE });
const MOCK_VIEW_NAME = `${PUBLISH.view} ${messages.externalLink.newTabHint}`;

const renderDialog = customRender(SharedChangeDialog, {
  title: MOCK_DIALOG_TITLE,
  changes: [MOCK_CHANGE],
  describeChange: () => MOCK_CHANGE_LINE,
  onPublishEverywhere: vi.fn(),
  onCopy: vi.fn(),
  onClose: vi.fn(),
});

describe(`<${SharedChangeDialog.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    vi.mocked(usePathname).mockReturnValue(
      contentEditorRoutes.dashboardContentDocument(
        CONTENT_SECTION.PAGES,
        MOCK_SECTION_ID,
      ),
    );
  });

  describe('as opened', () => {
    beforeEach(() => {
      renderDialog();
    });

    it('names how many other pages change and why', () => {
      const dialog = screen.getByRole('alertdialog', {
        name: MOCK_DIALOG_TITLE,
      });
      const changeLine = screen.getByText(MOCK_CHANGE_LINE);
      const warning = screen.getByText(PUBLISH.updatesEverywhere);

      expect(dialog).toBeInTheDocument();
      expect(changeLine).toBeInTheDocument();
      expect(warning).toBeInTheDocument();
    });

    it('links each other page to its editor in a new tab, naming the page', () => {
      const views = screen.getAllByRole('link', { name: MOCK_VIEW_NAME });

      expect(views).toHaveLength(2);
      expect(views[0]).toHaveAccessibleDescription(MOCK_ABOUT.title);
      expect(views[0]).toHaveAttribute('target', '_blank');
      expect(views[1]).toHaveAttribute(
        'href',
        contentEditorRoutes.dashboardContentDocument(
          CONTENT_SECTION.PAGES,
          MOCK_PRICING.id,
        ),
      );
    });

    it('starts on Publish everywhere', async () => {
      const publishEverywhere = screen.getByRole('button', {
        name: PUBLISH.publishEverywhere,
      });

      await waitFor(() => {
        expect(publishEverywhere).toHaveFocus();
      });
    });
  });

  it('publishes everywhere', async () => {
    const onPublishEverywhere = vi.fn();
    renderDialog({ onPublishEverywhere });
    const publishEverywhere = screen.getByRole('button', {
      name: PUBLISH.publishEverywhere,
    });

    await user.click(publishEverywhere);

    expect(onPublishEverywhere).toHaveBeenCalledOnce();
  });

  it('makes a copy for this page', async () => {
    const onCopy = vi.fn();
    renderDialog({ onCopy });
    const copyButton = screen.getByRole('button', {
      name: PUBLISH.copyForThisPage,
    });

    await user.click(copyButton);

    expect(onCopy).toHaveBeenCalledOnce();
  });

  it('offers no copy where there is no page to copy for', () => {
    renderDialog({ onCopy: undefined });

    const copyButton = screen.queryByRole('button', {
      name: PUBLISH.copyForThisPage,
    });

    expect(copyButton).not.toBeInTheDocument();
  });

  it('closes with Cancel', async () => {
    const onClose = vi.fn();
    renderDialog({ onClose });
    const cancel = screen.getByRole('button', { name: PUBLISH.cancel });

    await user.click(cancel);

    expect(onClose).toHaveBeenCalledOnce();
  });
});
